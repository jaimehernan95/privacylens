const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { MAX_LENGTH, analyzeText, validateAiOutput } = require("./analyzer.js");

const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/analyzer.js": ["analyzer.js", "text/javascript; charset=utf-8"],
  "/script.js": ["script.js", "text/javascript; charset=utf-8"],
  "/qr.js": ["qr.js", "text/javascript; charset=utf-8"],
  "/vendor/qrcode-generator.js": ["vendor/qrcode-generator.js", "text/javascript; charset=utf-8"],
  "/vendor/jsQR.js": ["vendor/jsQR.js", "text/javascript; charset=utf-8"]
};

const SYSTEM_PROMPT = [
  "You read fictional text shared in a privacy demo. Classify it into exactly one category:",
  "suspicious_message, privacy_notice, breach_notice, or no_issue.",
  "Return ONLY valid JSON with keys: category, resultTitle, summary, findings, noticing.",
  "findings must be an array of [label, exact_quote] pairs copied verbatim from the text.",
  "Do not give legal advice. Do not say a message is guaranteed safe. Do not invent facts."
].join(" ");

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

function readJsonBody(req, maxBytes = 32768) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error("Payload too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        reject(Object.assign(new Error("Invalid JSON"), { status: 400 }));
      }
    });
    req.on("error", () => reject(Object.assign(new Error("Request error"), { status: 400 })));
  });
}

async function tryLiveAi(text) {
  if (process.env.DEMO_SANDBOX === "true") return null;
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const endpoint = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:") return null;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text }
        ]
      }),
      redirect: "error",
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== "string") return null;
    return validateAiOutput(JSON.parse(content), text);
  } catch (error) {
    return null;
  }
}

async function analyzeRoute(req, res) {
  const type = String(req.headers["content-type"] || "");
  if (!type.toLowerCase().includes("application/json")) {
    return respond(res, 415, JSON.stringify({ error: "Content-Type must be application/json" }));
  }
  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    return respond(res, error.status || 400, JSON.stringify({ error: error.message }));
  }
  const text = typeof body?.text === "string" ? body.text.replace(/^\uFEFF/, "").trim() : "";
  if (!text) return respond(res, 400, JSON.stringify({ error: "Please provide fictional text to analyze." }));
  if (text.length > MAX_LENGTH) {
    return respond(res, 400, JSON.stringify({ error: "Text is too long (limit is 12,000 characters)." }));
  }
  const aiResult = await tryLiveAi(text);
  const result = aiResult || analyzeText(text);
  return respond(res, 200, JSON.stringify(result));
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
  let pathname;
  try { pathname = new URL(req.url, "http://localhost").pathname; }
  catch (error) { return respond(res, 400, "Bad request", "text/plain; charset=utf-8"); }

  if (pathname === "/healthz" && req.method === "GET") return respond(res, 200, JSON.stringify({ status: "ok" }));
  if (pathname === "/api/analyze" && req.method === "POST") return analyzeRoute(req, res);
  if (req.method !== "GET" && req.method !== "HEAD") return respond(res, 405, "Method not allowed", "text/plain; charset=utf-8");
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
