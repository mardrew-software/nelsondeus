// Shared store logic, deliberately free of third-party dependencies.
//
// It only relies on the global `fetch` (Node 18+) so it can run unchanged in the
// local Express server and inside the Vercel serverless function. Keeping the
// function's import graph free of CommonJS-only packages (Express, node-fetch,
// the Mollie SDK) avoids the `Dynamic require of "..." is not supported` crash
// that caused FUNCTION_INVOCATION_FAILED when Vercel bundled the function.

const MOLLIE_API = "https://api.mollie.com/v2";
const CURRENCY = "EUR";

function hygraphEndpoint(): string {
  const endpoint =
    process.env.HYGRAPH_ENDPOINT ?? process.env.VITE_HYGRAPH_ENDPOINT;
  if (!endpoint) throw new Error("Hygraph endpoint is not configured");
  return endpoint;
}

function siteUrl(): string {
  return process.env.SITE_URL ?? "http://localhost:5173";
}

function mollieApiKey(): string {
  const apiKey = process.env.MOLLIE_API_KEY;
  if (!apiKey) throw new Error("MOLLIE_API_KEY is not configured");
  return apiKey;
}

export interface CustomerDetails {
  name: string;
  email: string;
  streetAndNumber: string;
  postalCode: string;
  city: string;
  country: string;
  region?: string;
}

export interface ApiResult {
  status: number;
  body: unknown;
}

interface ProductRecord {
  name: string;
  slug: string;
  price: number;
}

export function parseCustomer(input: unknown): CustomerDetails | null {
  if (!input || typeof input !== "object") return null;

  const raw = input as Record<string, unknown>;
  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  const name = str(raw.name);
  const email = str(raw.email);
  const streetAndNumber = str(raw.streetAndNumber);
  const postalCode = str(raw.postalCode);
  const city = str(raw.city);
  const country = str(raw.country).toUpperCase();
  const region = str(raw.region);

  if (!name || !email || !streetAndNumber || !city || !country) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (!/^[A-Z]{2}$/.test(country)) return null;

  return {
    name,
    email,
    streetAndNumber,
    postalCode,
    city,
    country,
    region: region || undefined,
  };
}

async function fetchProductBySlug(slug: string): Promise<ProductRecord | null> {
  const response = await fetch(hygraphEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query ProductBySlug($slug: String!) {
        product(where: { slug: $slug }) { name slug price }
      }`,
      variables: { slug },
    }),
  });

  const json = (await response.json()) as {
    data?: { product: ProductRecord | null };
    errors?: unknown;
  };
  if (json.errors) throw new Error("Hygraph query failed");
  return json.data?.product ?? null;
}

async function mollie<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${MOLLIE_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${mollieApiKey()}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const json = (await response.json()) as unknown;
  if (!response.ok) {
    throw new Error(`Mollie request failed (${response.status}): ${JSON.stringify(json)}`);
  }
  return json as T;
}

// Creates a Mollie payment for a single product and resolves its hosted checkout URL.
export async function createCheckout(payload: unknown): Promise<ApiResult> {
  const body = (payload ?? {}) as Record<string, unknown>;
  const slug = String(body.slug ?? "").trim();
  if (!slug) return { status: 400, body: { error: "Missing product slug" } };

  const customer = parseCustomer(body.customer);
  if (!customer) {
    return { status: 400, body: { error: "Missing or invalid shipping details" } };
  }

  // Always resolve the price server-side; never trust the client.
  const product = await fetchProductBySlug(slug);
  if (!product) return { status: 404, body: { error: "Product not found" } };

  const [givenName, ...rest] = customer.name.split(/\s+/);
  const familyName = rest.join(" ") || givenName;

  const address = {
    givenName,
    familyName,
    email: customer.email,
    streetAndNumber: customer.streetAndNumber,
    postalCode: customer.postalCode || undefined,
    city: customer.city,
    country: customer.country,
    region: customer.region,
  };

  const payment = await mollie<{ _links?: { checkout?: { href?: string } } }>(
    "/payments",
    {
      method: "POST",
      body: JSON.stringify({
        amount: { currency: CURRENCY, value: product.price.toFixed(2) },
        description: product.name,
        redirectUrl: `${siteUrl()}/store/thanks`,
        webhookUrl: `${siteUrl()}/api/webhook`,
        // Customer + shipping details are stored on the payment and shown in the
        // Mollie dashboard, alongside the free-form metadata below.
        billingAddress: address,
        shippingAddress: address,
        metadata: {
          slug: product.slug,
          name: customer.name,
          email: customer.email,
          streetAndNumber: customer.streetAndNumber,
          postalCode: customer.postalCode,
          city: customer.city,
          country: customer.country,
          region: customer.region ?? "",
        },
      }),
    },
  );

  const checkoutUrl = payment._links?.checkout?.href;
  if (!checkoutUrl) throw new Error("Mollie did not return a checkout URL");
  return { status: 200, body: { checkoutUrl } };
}

export async function getPaymentStatus(id: string): Promise<ApiResult> {
  const payment = await mollie<{ status?: string }>(
    `/payments/${encodeURIComponent(id)}`,
  );
  const status = payment.status ?? "unknown";
  return { status: 200, body: { status, paid: status === "paid" } };
}

export async function handleWebhook(payload: unknown): Promise<ApiResult> {
  const raw = (payload ?? {}) as Record<string, unknown>;
  const id = typeof raw.id === "string" ? raw.id : undefined;
  if (!id) return { status: 400, body: { error: "Missing payment id" } };

  const payment = await mollie<{ status?: string; metadata?: Record<string, unknown> }>(
    `/payments/${encodeURIComponent(id)}`,
  );

  if (payment.status === "paid") {
    // Fulfilment point: the shipping details live on payment.metadata and are
    // also visible on the transaction in the Mollie dashboard.
    const m = payment.metadata ?? {};
    console.log(
      `[store] payment ${id} paid — ${m.name ?? "?"} <${m.email ?? "?"}> ` +
      `${m.streetAndNumber ?? ""}, ${m.postalCode ?? ""} ${m.city ?? ""} ${m.country ?? ""}`,
    );
  }

  return { status: 200, body: { ok: true } };
}
