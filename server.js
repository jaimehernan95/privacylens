const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/script.js": ["script.js", "text/javascript; charset=utf-8"],
  "/qr.js": ["qr.js", "text/javascript; charset=utf-8"],
  "/vendor/qrcode-generator.js": ["vendor/qrcode-generator.js", "text/javascript; charset=utf-8"],
  "/vendor/jsQR.js": ["vendor/jsQR.js", "text/javascript; charset=utf-8"]
};

function respond(res, status, body, contentType = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'self'; img-src 'self' data:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

async function examples(res) {
  const project = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!project || !key) return respond(res, 503, JSON.stringify({ error: "Examples not configured" }));
  try {
    const url = new URL(project);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co") || url.username || url.password || url.search || url.hash || (url.pathname !== "/" && url.pathname !== "")) throw new Error("Invalid project URL");
    url.pathname = "/rest/v1/privacylens_examples";
    url.searchParams.set("select", "id,content");
    const result = await fetch(url, {
      headers: { apikey: key, Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(5000)
    });
    if (!result.ok) throw new Error("Data request failed");
    const body = await result.text();
    if (body.length > 100000 || !Array.isArray(JSON.parse(body))) throw new Error("Invalid data response");
    return respond(res, 200, body);
  } catch (error) {
    return respond(res, 503, JSON.stringify({ error: "Examples unavailable" }));
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") return respond(res, 405, "Method not allowed", "text/plain; charset=utf-8");
  let pathname;
  try { pathname = new URL(req.url, "http://localhost").pathname; }
  catch (error) { return respond(res, 400, "Bad request", "text/plain; charset=utf-8"); }
  if (pathname === "/api/examples" && req.method === "GET") return examples(res);
  const file = files[pathname];
  if (!file) return respond(res, 404, "Not found", "text/plain; charset=utf-8");
  try {
    const body = await fs.readFile(path.join(__dirname, file[0]));
    return respond(res, 200, req.method === "HEAD" ? "" : body, file[1]);
  } catch (error) {
    return respond(res, 500, "Unable to load page", "text/plain; charset=utf-8");
  }
});

if (require.main === module) server.listen(process.env.PORT || 3000, "0.0.0.0", () => console.log("PrivacyLens is ready"));
module.exports = server;
