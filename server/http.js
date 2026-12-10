// Minimal request/response helpers shared by the Vercel functions.
// Plain CommonJS so it loads unchanged in Vercel's Node runtime.

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("error", reject);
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

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(body));
}

module.exports = { readBody, send };
