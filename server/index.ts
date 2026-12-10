import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { createMollieClient } from "@mollie/api-client";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = Number(process.env.PORT ?? 3001);
const SITE_URL = process.env.SITE_URL ?? "http://localhost:5173";
const CURRENCY = "EUR";
const HYGRAPH_ENDPOINT =
  process.env.HYGRAPH_ENDPOINT ?? process.env.VITE_HYGRAPH_ENDPOINT;

let mollieClient: ReturnType<typeof createMollieClient> | null = null;

function getMollie() {
  const apiKey = process.env.MOLLIE_API_KEY;
  if (!apiKey) throw new Error("MOLLIE_API_KEY is not configured");
  if (!mollieClient) mollieClient = createMollieClient({ apiKey });
  return mollieClient;
}

if (!process.env.MOLLIE_API_KEY) {
  console.warn("[store] MOLLIE_API_KEY is not set — checkout will fail until it is configured.");
}
if (!HYGRAPH_ENDPOINT) {
  console.warn("[store] HYGRAPH_ENDPOINT is not set — product lookups will fail.");
}

interface ProductRecord {
  name: string;
  slug: string;
  price: number;
}

interface CustomerDetails {
  name: string;
  email: string;
  streetAndNumber: string;
  postalCode: string;
  city: string;
  country: string;
  region?: string;
}

function parseCustomer(input: unknown): CustomerDetails | null {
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
  if (!HYGRAPH_ENDPOINT) throw new Error("Hygraph endpoint is not configured");

  const response = await fetch(HYGRAPH_ENDPOINT, {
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

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Creates a Mollie payment for a single product and returns its hosted checkout URL.
app.post("/api/checkout", async (req, res) => {
  try {
    const slug = String(req.body?.slug ?? "").trim();
    if (!slug) {
      res.status(400).json({ error: "Missing product slug" });
      return;
    }

    const customer = parseCustomer(req.body?.customer);
    if (!customer) {
      res.status(400).json({ error: "Missing or invalid shipping details" });
      return;
    }

    // Always resolve the price server-side; never trust the client.
    const product = await fetchProductBySlug(slug);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }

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

    const payment = await getMollie().payments.create({
      amount: { currency: CURRENCY, value: product.price.toFixed(2) },
      description: product.name,
      redirectUrl: `${SITE_URL}/store/thanks`,
      webhookUrl: `${SITE_URL}/api/webhook`,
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
    });

    res.json({ checkoutUrl: payment.getCheckoutUrl() });
  } catch (error) {
    console.error("[store] checkout error", error);
    res.status(500).json({ error: "Unable to start checkout" });
  }
});

// Mollie posts application/x-www-form-urlencoded with a single `id`.
app.post("/api/webhook", async (req, res) => {
  const id = typeof req.body?.id === "string" ? req.body.id : undefined;
  if (!id) {
    res.sendStatus(400);
    return;
  }

  try {
    const payment = await getMollie().payments.get(id);
    if (payment.status === "paid") {
      // Fulfilment point: the shipping details live on payment.metadata and are
      // also visible on the transaction in the Mollie dashboard.
      const m = (payment.metadata ?? {}) as Record<string, unknown>;
      console.log(
        `[store] payment ${id} paid — ${m.name ?? "?"} <${m.email ?? "?"}> ` +
        `${m.streetAndNumber ?? ""}, ${m.postalCode ?? ""} ${m.city ?? ""} ${m.country ?? ""}`,
      );
    }
    res.sendStatus(200);
  } catch (error) {
    console.error("[store] webhook error", error);
    res.sendStatus(500);
  }
});

app.get("/api/payment/:id", async (req, res) => {
  try {
    const payment = await getMollie().payments.get(req.params.id);
    res.json({ status: payment.status, paid: payment.status === "paid" });
  } catch (error) {
    console.error("[store] payment lookup error", error);
    res.status(500).json({ error: "Unable to load payment" });
  }
});

// Locally we serve the built SPA from the same origin and bind a port.
// On Vercel the platform serves the static build and invokes the exported app
// as a function, so both are skipped there.
if (!process.env.VERCEL) {
  const distDir = path.resolve(__dirname, "../dist");
  app.use(express.static(distDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });

  app.listen(PORT, () => {
    console.log(`[store] API listening on http://localhost:${PORT}`);
  });
}

export default app;
