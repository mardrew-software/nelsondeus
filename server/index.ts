import path from "node:path";
import express from "express";
import { createCheckout, getPaymentStatus, handleWebhook } from "./store.js";

const PORT = Number(process.env.PORT ?? 3001);

if (!process.env.MOLLIE_API_KEY) {
  console.warn("[store] MOLLIE_API_KEY is not set — checkout will fail until it is configured.");
}
if (!process.env.HYGRAPH_ENDPOINT && !process.env.VITE_HYGRAPH_ENDPOINT) {
  console.warn("[store] HYGRAPH_ENDPOINT is not set — product lookups will fail.");
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.post("/api/checkout", async (req, res) => {
  try {
    const result = await createCheckout(req.body);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("[store] checkout error", error);
    res.status(500).json({ error: "Unable to start checkout" });
  }
});

// Mollie posts application/x-www-form-urlencoded with a single `id`.
app.post("/api/webhook", async (req, res) => {
  try {
    const result = await handleWebhook(req.body);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("[store] webhook error", error);
    res.status(500).json({ error: "Webhook failed" });
  }
});

app.get("/api/payment/:id", async (req, res) => {
  try {
    const result = await getPaymentStatus(req.params.id);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error("[store] payment lookup error", error);
    res.status(500).json({ error: "Unable to load payment" });
  }
});

// Locally we serve the built SPA from the same origin and bind a port.
// On Vercel the platform serves the static build and invokes the exported app
// as a function, so both are skipped there.
if (!process.env.VERCEL) {
  const distDir = path.resolve(process.cwd(), "dist");
  app.use(express.static(distDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });

  app.listen(PORT, () => {
    console.log(`[store] API listening on http://localhost:${PORT}`);
  });
}

export default app;
