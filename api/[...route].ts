// Vercel Function entry point for every `/api/*` route.
//
// The Express app is imported lazily and defensively so that any module-load
// failure surfaces as a readable HTTP error instead of an opaque
// FUNCTION_INVOCATION_FAILED from Vercel.
import type { IncomingMessage, ServerResponse } from "node:http";

type NodeHandler = (req: IncomingMessage, res: ServerResponse) => unknown;

let appPromise: Promise<NodeHandler> | null = null;

function loadApp(): Promise<NodeHandler> {
    if (!appPromise) {
        appPromise = import("../server/index").then(
            (mod) =>
                (mod as { default?: NodeHandler }).default ??
                (mod as unknown as NodeHandler),
        );
    }
    return appPromise;
}

export default async function handler(
    req: IncomingMessage,
    res: ServerResponse,
): Promise<void> {
    try {
        const app = await loadApp();
        app(req, res);
    } catch (error) {
        const err = error as Error;
        console.error("[store] failed to load api handler", err);
        res.statusCode = 500;
        res.setHeader("content-type", "application/json");
        res.end(
            JSON.stringify({
                error: "Failed to load API handler",
                detail: String(err?.stack ?? err),
            }),
        );
    }
}
