const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { MAX_LENGTH, cleanInput, orchestrateRuleBased, reviewDraft, validateAiOutput } = require("./analyzer.js");
const samples = require("./samples.js");

const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/how-it-works": ["how-it-works.html", "text/html; charset=utf-8"],
  "/how-it-works.html": ["how-it-works.html", "text/html; charset=utf-8"],
  "/samples.js": ["samples.js", "text/javascript; charset=utf-8"],
  "/demo.js": ["demo.js", "text/javascript; charset=utf-8"],
  "/threats": ["threats.html", "text/html; charset=utf-8"],
  "/threats.html": ["threats.html", "text/html; charset=utf-8"],
  "/slides": ["slides.html", "text/html; charset=utf-8"],
  "/slides.html": ["slides.html", "text/html; charset=utf-8"],
  "/slides.css": ["slides.css", "text/css; charset=utf-8"],
  "/slides.js": ["slides.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/threats.css": ["threats.css", "text/css; charset=utf-8"],
  "/analyzer.js": ["analyzer.js", "text/javascript; charset=utf-8"],
  "/ocr.js": ["ocr.js", "text/javascript; charset=utf-8"],
  "/script.js": ["script.js", "text/javascript; charset=utf-8"],
  "/qr.js": ["qr.js", "text/javascript; charset=utf-8"],
  "/threats.js": ["threats.js", "text/javascript; charset=utf-8"],
  "/vendor/qrcode-generator.js": ["vendor/qrcode-generator.js", "text/javascript; charset=utf-8"],
  "/vendor/jsQR.js": ["vendor/jsQR.js", "text/javascript; charset=utf-8"],
  "/vendor/tesseract/tesseract.min.js": ["vendor/tesseract/tesseract.min.js", "text/javascript; charset=utf-8"],
  "/vendor/tesseract/worker.min.js": ["vendor/tesseract/worker.min.js", "text/javascript; charset=utf-8"],
  "/vendor/tesseract/tesseract-core-lstm.wasm.js": ["vendor/tesseract/tesseract-core-lstm.wasm.js", "text/javascript; charset=utf-8"],
  "/vendor/tesseract/tesseract-core-lstm.wasm": ["vendor/tesseract/tesseract-core-lstm.wasm", "application/wasm"],
  "/vendor/tesseract/eng.traineddata.gz": ["vendor/tesseract/eng.traineddata.gz", "application/octet-stream"],
  "/assets/earth-night.jpg": ["assets/earth-night.jpg", "image/jpeg"],
  "/assets/earth-blue-marble.jpg": ["assets/earth-blue-marble.jpg", "image/jpeg"],
  "/assets/privacylens-result.png": ["assets/privacylens-result.png", "image/png"],
  "/assets/privacylens-logo.png": ["assets/privacylens-logo.png", "image/png"],
  "/assets/pitch/linda.jpg": ["assets/pitch/linda.jpg", "image/jpeg"],
  "/assets/pitch/phone-letter-check.jpg": ["assets/pitch/phone-letter-check.jpg", "image/jpeg"],
  "/assets/pitch/phone-letter-shock.mp4": ["assets/pitch/phone-letter-shock.mp4", "video/mp4"],
  "/assets/pitch/phone-letter-shock.webp": ["assets/pitch/phone-letter-shock.webp", "image/webp"],
  "/assets/pitch/phone-email-check.jpg": ["assets/pitch/phone-email-check.jpg", "image/jpeg"],
  "/assets/pitch/phone-threat-shock.mp4": ["assets/pitch/phone-threat-shock.mp4", "video/mp4"],
  "/assets/pitch/phone-threat-shock.webp": ["assets/pitch/phone-threat-shock.webp", "image/webp"],
  "/docs/assets/privacylens-demo.gif": ["docs/assets/privacylens-demo.gif", "image/gif"],
  "/assets/pitch/page-01.jpg": ["assets/pitch/page-01.jpg", "image/jpeg"],
  "/assets/pitch/page-02.jpg": ["assets/pitch/page-02.jpg", "image/jpeg"],
  "/assets/pitch/page-03.jpg": ["assets/pitch/page-03.jpg", "image/jpeg"],
  "/assets/pitch/page-04.jpg": ["assets/pitch/page-04.jpg", "image/jpeg"],
  "/assets/pitch/page-05.jpg": ["assets/pitch/page-05.jpg", "image/jpeg"],
  "/assets/pitch/page-06.jpg": ["assets/pitch/page-06.jpg", "image/jpeg"],
  "/assets/fonts/SpaceGrotesk.ttf": ["assets/fonts/SpaceGrotesk.ttf", "font/ttf"],
  "/assets/fonts/Inter.ttf": ["assets/fonts/Inter.ttf", "font/ttf"],
  "/assets/fonts/OFL.txt": ["assets/fonts/OFL.txt", "text/plain; charset=utf-8"]
};

const SYSTEM_PROMPT = [
  "You read fictional text shared in a privacy demo. Classify it into exactly one category:",
  "suspicious_message, privacy_notice, breach_notice, or no_issue.",
  "Delivery texts ('package could not be delivered', 'reschedule', 'to avoid return') with lookalike or defanged links are suspicious_message.",
  "Return ONLY valid JSON with keys: category, organization, resultTitle, summary, asking ({text, source_quote}), findings ([[label, exact_quote]]), noticing.",
  "Every quote MUST be copied verbatim from the input text. Do not give legal advice or say a message is safe."
].join(" ");

let threatCache = { expiresAt: 0, payload: null };

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; connect-src 'self' https://privacylens-8vbz.onrender.com blob: data:; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  "Cache-Control": "no-store"
};

function respond(res, status, body, contentType = "application/json; charset=utf-8", extraHeaders = {}) {
  const payload = body == null ? "" : body;
  const length = Buffer.isBuffer(payload) ? payload.length : Buffer.byteLength(String(payload));
  res.writeHead(status, {
    "Content-Type": contentType,
    "Content-Length": length,
    ...SECURITY_HEADERS,
    ...extraHeaders
  });
  res.end(payload);
}

function parseByteRange(rangeHeader, size) {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader).trim());
  if (!match) return { error: true };
  let start = match[1] === "" ? null : Number(match[1]);
  let end = match[2] === "" ? null : Number(match[2]);
  if (start === null && end === null) return { error: true };
  if (start === null) {
    const suffix = end;
    if (!Number.isInteger(suffix) || suffix <= 0) return { error: true };
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    if (!Number.isInteger(start) || start < 0 || start >= size) return { error: true };
    if (end === null || end >= size) end = size - 1;
    if (!Number.isInteger(end) || end < start) return { error: true };
  }
  return { start, end };
}

async function serveStatic(req, res, filePath, contentType) {
  const fullPath = path.join(__dirname, filePath);
  const body = await fs.readFile(fullPath);
  const size = body.length;
  const range = parseByteRange(req.headers.range, size);
  if (range?.error) {
    res.writeHead(416, {
      "Content-Type": contentType,
      "Content-Range": `bytes */${size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": 0,
      ...SECURITY_HEADERS
    });
    return res.end();
  }
  if (range) {
    const chunk = body.subarray(range.start, range.end + 1);
    res.writeHead(206, {
      "Content-Type": contentType,
      "Content-Length": chunk.length,
      "Content-Range": `bytes ${range.start}-${range.end}/${size}`,
      "Accept-Ranges": "bytes",
      ...SECURITY_HEADERS
    });
    return res.end(req.method === "HEAD" ? "" : chunk);
  }
  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": size,
    "Accept-Ranges": "bytes",
    ...SECURITY_HEADERS
  });
  return res.end(req.method === "HEAD" ? "" : body);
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

async function fetchJson(url, timeoutMs = 7000) {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "PrivacyLens-Hackathon-Demo/1.0" },
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function threatsRoute(res) {
  const cors = { "Access-Control-Allow-Origin": "*" };
  if (threatCache.payload && Date.now() < threatCache.expiresAt) {
    return respond(res, 200, JSON.stringify(threatCache.payload), "application/json; charset=utf-8", cors);
  }

  const [ransomRes, infoconRes, topIpsRes, cisaRes] = await Promise.allSettled([
    fetchJson("https://api.ransomware.live/v2/recentvictims"),
    fetchJson("https://isc.sans.edu/api/infocon?json"),
    fetchJson("https://isc.sans.edu/api/topips/records/15?json"),
    fetchJson("https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json")
  ]);

  const sources = [];
  const countryMap = new Map();
  let recentIncidentTotal = 0;

  if (ransomRes.status === "fulfilled" && Array.isArray(ransomRes.value)) {
    sources.push("ransomware.live");
    for (const item of ransomRes.value.slice(0, 120)) {
      const code = typeof item?.country === "string" ? item.country.trim().toUpperCase() : "";
      if (!/^[A-Z]{2}$/.test(code)) continue;
      recentIncidentTotal += 1;
      const rawSector = typeof item?.activity === "string" ? item.activity.trim() : "";
      const sector = rawSector && !/^(not found|unknown|n\/a)$/i.test(rawSector) ? rawSector : "Other sectors";
      const date = typeof item?.attackdate === "string" ? item.attackdate.slice(0, 10) : "";
      const entry = countryMap.get(code) || { code, count: 0, sectors: {}, latestDate: "" };
      entry.count += 1;
      entry.sectors[sector] = (entry.sectors[sector] || 0) + 1;
      if (date > entry.latestDate) entry.latestDate = date;
      countryMap.set(code, entry);
    }
  }

  const countries = [...countryMap.values()]
    .map(entry => ({
      code: entry.code,
      count: entry.count,
      latestDate: entry.latestDate,
      sectors: Object.entries(entry.sectors)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name)
    }))
    .sort((a, b) => b.count - a.count);

  let infocon = null;
  if (infoconRes.status === "fulfilled" && typeof infoconRes.value?.status === "string") {
    sources.push("SANS ISC");
    infocon = infoconRes.value.status.toLowerCase();
  }

  let topScannerReports = null;
  let topScannerTargets = null;
  if (topIpsRes.status === "fulfilled" && Array.isArray(topIpsRes.value)) {
    if (!sources.includes("SANS ISC")) sources.push("SANS ISC");
    topScannerReports = topIpsRes.value.reduce((sum, item) => sum + (Number(item?.reports) || 0), 0);
    topScannerTargets = topIpsRes.value.reduce((sum, item) => sum + (Number(item?.targets) || 0), 0);
  }

  let cisaTotal = null;
  let recentCves = [];
  if (cisaRes.status === "fulfilled" && Array.isArray(cisaRes.value?.vulnerabilities)) {
    sources.push("CISA KEV");
    cisaTotal = Number(cisaRes.value.count) || cisaRes.value.vulnerabilities.length;
    recentCves = cisaRes.value.vulnerabilities.slice(0, 6).map(v => ({
      cveID: String(v.cveID || ""),
      vendor: String(v.vendorProject || ""),
      product: String(v.product || ""),
      dateAdded: String(v.dateAdded || ""),
      ransomware: String(v.knownRansomwareCampaignUse || "Unknown")
    }));
  }

  if (sources.length === 0) {
    return respond(res, 503, JSON.stringify({ error: "Live public threat feeds could not be reached right now." }), "application/json; charset=utf-8", cors);
  }

  const payload = {
    fetchedAt: new Date().toISOString(),
    sources,
    infocon,
    topScannerReports,
    topScannerTargets,
    recentIncidentTotal,
    countries,
    cisaTotal,
    recentCves
  };

  threatCache = { expiresAt: Date.now() + 5 * 60 * 1000, payload };
  return respond(res, 200, JSON.stringify(payload), "application/json; charset=utf-8", cors);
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

async function runAgentPipeline(rawText) {
  const text = cleanInput(rawText);
  const aiReviewed = await tryLiveAi(text);
  if (aiReviewed) return aiReviewed;
  const draft = orchestrateRuleBased(text);
  if (draft.error) return draft;
  return reviewDraft(draft, text);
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
  const text = cleanInput(typeof body?.text === "string" ? body.text : "");
  if (!text) return respond(res, 400, JSON.stringify({ error: "Please provide fictional text to analyze." }));
  if (text.length > MAX_LENGTH) {
    return respond(res, 400, JSON.stringify({ error: "Text is too long (limit is 12,000 characters)." }));
  }
  const result = await runAgentPipeline(text);
  return respond(res, 200, JSON.stringify(result));
}

// MCP JSON-RPC 2.0 endpoint exposing the Orchestrator and Reviewer agents
const MCP_TOOLS = [
  {
    name: "privacylens_orchestrate",
    description: "Run the PrivacyLens Orchestrator + Reviewer pipeline on fictional text and return structured risk, quotes, actions, approval, and confidence.",
    inputSchema: {
      type: "object",
      properties: { text: { type: "string", description: "Fictional message, privacy notice, or breach notice text." } },
      required: ["text"]
    }
  },
  {
    name: "privacylens_review",
    description: "Run the PrivacyLens Policy & Quote Reviewer against a draft response and original text to compute approval status and confidence.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string" },
        draft: { type: "object" }
      },
      required: ["text", "draft"]
    }
  }
];

async function mcpRoute(req, res) {
  const type = String(req.headers["content-type"] || "");
  if (!type.toLowerCase().includes("application/json")) {
    return respond(res, 415, JSON.stringify({ error: "Content-Type must be application/json" }));
  }
  let rpc;
  try {
    rpc = await readJsonBody(req);
  } catch (error) {
    return respond(res, 400, JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: error.message } }));
  }
  const id = rpc?.id ?? null;
  const method = rpc?.method;

  if (method === "initialize") {
    return respond(res, 200, JSON.stringify({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        serverInfo: { name: "privacylens-mcp", version: "2.1.0" },
        capabilities: { tools: {} }
      }
    }));
  }

  if (method === "tools/list") {
    return respond(res, 200, JSON.stringify({ jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } }));
  }

  if (method === "tools/call") {
    const name = rpc?.params?.name;
    const args = rpc?.params?.arguments || {};
    if (name === "privacylens_orchestrate") {
      const text = cleanInput(typeof args.text === "string" ? args.text : "");
      if (!text || text.length > MAX_LENGTH) {
        return respond(res, 200, JSON.stringify({
          jsonrpc: "2.0",
          id,
          result: { isError: true, content: [{ type: "text", text: "Provide fictional text between 1 and 12,000 characters." }] }
        }));
      }
      const card = await runAgentPipeline(text);
      return respond(res, 200, JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(card) }], structuredContent: card }
      }));
    }
    if (name === "privacylens_review") {
      const reviewed = reviewDraft(args.draft, args.text);
      return respond(res, 200, JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(reviewed) }], structuredContent: reviewed }
      }));
    }
    return respond(res, 200, JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32601, message: "Unknown tool" } }));
  }

  return respond(res, 200, JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32601, message: "Method not found" } }));
}

function localExamples() {
  return ["scam", "notice", "breach"].map(id => ({ id, content: samples[id] }));
}

async function examples(res) {
  const project = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (project && key) {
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
      const rows = JSON.parse(body);
      if (body.length > 100000 || !Array.isArray(rows) || !rows.length) throw new Error("Invalid data response");
      return respond(res, 200, body);
    } catch (error) {
      // Keep the demo working with the built-in fictional examples.
    }
  }
  return respond(res, 200, JSON.stringify(localExamples()));
}

const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = new URL(req.url, "http://localhost").pathname; }
  catch (error) { return respond(res, 400, "Bad request", "text/plain; charset=utf-8"); }

  if (pathname === "/healthz" && req.method === "GET") return respond(res, 200, JSON.stringify({ status: "ok" }));
  if (pathname === "/api/analyze" && req.method === "POST") return analyzeRoute(req, res);
  if (pathname === "/mcp" && req.method === "POST") return mcpRoute(req, res);
  if (req.method !== "GET" && req.method !== "HEAD") return respond(res, 405, "Method not allowed", "text/plain; charset=utf-8");
  if (pathname === "/api/examples" && req.method === "GET") return examples(res);
  if (pathname === "/api/threats" && req.method === "GET") return threatsRoute(res);

  const file = files[pathname];
  if (!file) return respond(res, 404, "Not found", "text/plain; charset=utf-8");
  try {
    return await serveStatic(req, res, file[0], file[1]);
  } catch (error) {
    return respond(res, 500, "Unable to load page", "text/plain; charset=utf-8");
  }
});

if (require.main === module) server.listen(process.env.PORT || 3000, "0.0.0.0", () => console.log("PrivacyLens is ready"));
module.exports = server;
