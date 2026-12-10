// Vercel Function entry point. Exposing the Express app here gives every
// `/api/*` route (e.g. POST /api/checkout, POST /api/webhook) a serverless
// handler in production instead of hitting Vercel's static router.
import app from "../server/index";

export default app;
