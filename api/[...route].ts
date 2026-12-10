// Vercel Function entry point for every `/api/*` route.
//
// It intentionally avoids Express and every other third-party dependency: the
// store logic in `../server/store` only uses the global `fetch` API, so this
// function has no CommonJS dependency graph that could fail to load inside
// Vercel's serverless runtime.
import type { IncomingMessage, ServerResponse } from "node:http";
import { createCheckout, getPaymentStatus, handleWebhook } from "../server/store";

function readBody(req: IncomingMessage): Promise<unknown> {
    return new Promise((resolve) => {
        const chunks: Buffer[] = [];
        req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
        req.on("error", () => resolve(undefined));
        req.on("end", () => {
            const raw = Buffer.concat(chunks).toString("utf8").trim();
            if (!raw) return resolve(undefined);
            try {
                resolve(JSON.parse(raw));
            } catch {
                // Mollie posts `application/x-www-form-urlencoded` (e.g. "id=tr_...").
                resolve(Object.fromEntries(new URLSearchParams(raw)));
            }
        });
    });
}

function send(res: ServerResponse, status: number, body: unknown): void {
    res.statusCode = status;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify(body));
}

export default async function handler(
    req: IncomingMessage,
    res: ServerResponse,
): Promise<void> {
    const { pathname } = new URL(req.url ?? "/", "https://localhost");
    const method = req.method ?? "GET";

    try {
        if (method === "POST" && pathname === "/api/checkout") {
            const result = await createCheckout(await readBody(req));
            return send(res, result.status, result.body);
        }

        if (method === "POST" && pathname === "/api/webhook") {
            const result = await handleWebhook(await readBody(req));
            return send(res, result.status, result.body);
        }

        if (method === "GET" && pathname.startsWith("/api/payment/")) {
            const id = decodeURIComponent(pathname.slice("/api/payment/".length));
            const result = await getPaymentStatus(id);
            return send(res, result.status, result.body);
        }

        send(res, 404, { error: "Not found" });
    } catch (error) {
        console.error("[store] api error", error);
        send(res, 500, { error: "Internal server error" });
    }
}
