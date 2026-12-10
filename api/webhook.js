// Vercel Function: POST /api/webhook
// Plain CommonJS — see server/store.js for why.
const { handleWebhook } = require("../server/store.js");
const { readBody, send } = require("../server/http.js");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return send(res, 405, { error: "Method not allowed" });
  }

  try {
    const result = await handleWebhook(await readBody(req));
    send(res, result.status, result.body);
  } catch (error) {
    console.error("[store] webhook error", error);
    send(res, 500, { error: "Webhook failed" });
  }
};
