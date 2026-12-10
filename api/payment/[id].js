// Vercel Function: GET /api/payment/:id
// Plain CommonJS — see server/store.js for why.
const { getPaymentStatus } = require("../../server/store.js");
const { send } = require("../../server/http.js");

module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return send(res, 405, { error: "Method not allowed" });
  }

  try {
    const id =
      (req.query && req.query.id) ||
      decodeURIComponent(
        (req.url || "").split("?")[0].split("/").filter(Boolean).pop() || "",
      );
    const result = await getPaymentStatus(String(id));
    send(res, result.status, result.body);
  } catch (error) {
    console.error("[store] payment lookup error", error);
    send(res, 500, { error: "Unable to load payment" });
  }
};
