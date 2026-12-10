// Local development / self-hosted entry point.
//
// Loads `.env` here (and only here) so `server/index.ts` stays free of dotenv.
// On Vercel, environment variables are injected by the platform and the function
// imports `server/index.ts` directly — bundling dotenv into that ESM function is
// what caused `Dynamic require of "fs" is not supported` (FUNCTION_INVOCATION_FAILED).
import "dotenv/config";
import "./index";
