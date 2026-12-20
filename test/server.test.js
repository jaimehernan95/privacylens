const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const server = require("../server");
let base;

before(async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  delete process.env.AI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => new Promise(resolve => server.close(resolve)));

test("serves the demo, analyzer, threats map, and browser scripts", async () => {
  const page = await fetch(`${base}/`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /Drop a fictional file here, or choose an example/);
  assert.match(html, /data-example="scam"/);
  assert.match(html, /id="retry-scan"/);
  assert.match(html, /id="next-step"/);
  assert.match(html, /What will you do next\?/);
  assert.doesNotMatch(html, /data-sample=/);
  assert.match(html, /href="how-it-works.html">How does this work\?</);
  const how = await fetch(`${base}/how-it-works`);
  assert.equal(how.status, 200);
  assert.match(await how.text(), /data-sample="scam"/);
  assert.equal((await fetch(`${base}/samples.js`)).status, 200);
  assert.equal((await fetch(`${base}/demo.js`)).status, 200);
  assert.equal((await fetch(`${base}/analyzer.js`)).status, 200);
  assert.equal((await fetch(`${base}/ocr.js`)).status, 200);
  assert.equal((await fetch(`${base}/qr.js`)).status, 200);
  assert.equal((await fetch(`${base}/threats.html`)).status, 200);
  assert.equal((await fetch(`${base}/threats`)).status, 200);
  assert.equal((await fetch(`${base}/slides.html`)).status, 200);
  assert.equal((await fetch(`${base}/slides`)).status, 200);
  const slidesHtml = await (await fetch(`${base}/slides.html`)).text();
  assert.match(slidesHtml, /href="slides.css"/);
  assert.match(slidesHtml, /src="slides.js"/);
  assert.doesNotMatch(slidesHtml, /<style[\s>]/);
  assert.doesNotMatch(slidesHtml, /<script>/);
  assert.equal((await fetch(`${base}/slides.css`)).status, 200);
  assert.equal((await fetch(`${base}/slides.js`)).status, 200);
  assert.equal((await fetch(`${base}/threats.css`)).status, 200);
  assert.equal((await fetch(`${base}/threats.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/jsQR.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/tesseract/tesseract.min.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/tesseract/worker.min.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/tesseract/tesseract-core-lstm.wasm.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/tesseract/tesseract-core-lstm.wasm`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/tesseract/eng.traineddata.gz`)).status, 200);
  assert.equal((await fetch(`${base}/assets/earth-night.jpg`)).status, 200);
  assert.equal((await fetch(`${base}/assets/earth-blue-marble.jpg`)).status, 200);
  assert.equal((await fetch(`${base}/assets/privacylens-result.png`)).status, 200);
  assert.equal((await fetch(`${base}/assets/privacylens-logo.png`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/linda.jpg`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/phone-letter-check.jpg`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/phone-letter-shock.mp4`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/phone-letter-shock.webp`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/phone-email-check.jpg`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/phone-threat-shock.mp4`)).status, 200);
  assert.equal((await fetch(`${base}/assets/pitch/phone-threat-shock.webp`)).status, 200);
  assert.equal((await fetch(`${base}/docs/assets/privacylens-demo.gif`)).status, 200);
  assert.equal((await fetch(`${base}/assets/fonts/SpaceGrotesk.ttf`)).status, 200);
  assert.equal((await fetch(`${base}/assets/fonts/Inter.ttf`)).status, 200);
  assert.match(slidesHtml, /Meet Linda/);
  assert.match(slidesHtml, /Moments that matter/);
  assert.match(slidesHtml, /How the two agents check a message/);
  assert.match(slidesHtml, /phone-letter-shock\.webp/);
  assert.match(slidesHtml, /phone-threat-shock\.webp/);
  const threatsHtml = await (await fetch(`${base}/threats.html`)).text();
  assert.match(threatsHtml, /Top 10 countries right now/);
  assert.match(threatsHtml, /id="canada-panel"/);
  assert.match(threatsHtml, /id="show-all-countries"/);
  assert.match(slidesHtml, /live threats map/);
  assert.match(slidesHtml, /Deepiga Ganesan/);
  assert.match(slidesHtml, /Thais Lima/);
  assert.match(slidesHtml, /Vidhula Kooreti/);
  assert.match(slidesHtml, /Jaime Achircano/);
  assert.match(slidesHtml, /id="sound-toggle"/);
  const health = await fetch(`${base}/healthz`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
});

test("serves slide videos with byte ranges so browsers can play them", async () => {
  const full = await fetch(`${base}/assets/pitch/phone-letter-shock.mp4`);
  assert.equal(full.status, 200);
  assert.equal(full.headers.get("accept-ranges"), "bytes");
  const size = Number(full.headers.get("content-length"));
  assert.ok(size > 1000);
  const partial = await fetch(`${base}/assets/pitch/phone-threat-shock.mp4`, { headers: { Range: "bytes=0-1" } });
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get("content-range"), `bytes 0-1/${Number(partial.headers.get("content-range").split("/")[1])}`);
  assert.equal((await partial.arrayBuffer()).byteLength, 2);
});

test("does not serve arbitrary or private files", async () => {
  assert.equal((await fetch(`${base}/.git/config`)).status, 404);
  assert.equal((await fetch(`${base}/server.js`)).status, 404);
  assert.equal((await fetch(`${base}/supabase/examples.sql`)).status, 404);
});

test("keeps /api/examples and /api/threats read-only", async () => {
  const examples = await fetch(`${base}/api/examples`);
  assert.equal(examples.status, 200);
  const rows = await examples.json();
  assert.deepEqual(rows.map(row => row.id).sort(), ["breach", "notice", "scam"]);
  assert.ok(rows.every(row => row.content?.text && Array.isArray(row.content.do_now)));
  assert.equal((await fetch(`${base}/api/examples`, { method: "POST" })).status, 405);
  assert.equal((await fetch(`${base}/api/threats`, { method: "POST" })).status, 405);
});

test("POST /api/analyze catches USPS delivery text as red suspicious_message with review metadata", async () => {
  const uspsText = fs.readFileSync(path.join(__dirname, "fixtures", "usps-fictional.txt"), "utf8");
  const res = await fetch(`${base}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: uspsText })
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.category, "suspicious_message");
  assert.equal(data.risk_level, "red");
  assert.equal(data.review.status, "Approved");
  assert.ok(data.review.confidence_score >= 80);
  assert.ok(data.do_now.length >= 1);
  assert.ok(data.keep_an_eye_on.length >= 1);
});

test("POST /api/analyze classifies store privacy notice (yellow), breach (red), and no-issue (green + disclaimer)", async () => {
  const noIssueText = fs.readFileSync(path.join(__dirname, "fixtures", "no-issue.txt"), "utf8");
  const cases = [
    [
      "privacy_notice",
      "yellow",
      "By creating an account, you consent to Larkfield Market's collection of your name, shipping address, payment card details (stored for faster checkout) and disclosure to selected marketing partners, subject to commercially reasonable safeguards."
    ],
    [
      "breach_notice",
      "red",
      "Lakeside Public Library is writing about unauthorized access. Former staff social insurance numbers and home addresses may have been exposed."
    ],
    ["no_issue", "green", noIssueText]
  ];

  for (const [expectedCategory, expectedRisk, text] of cases) {
    const res = await fetch(`${base}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.category, expectedCategory);
    assert.equal(data.risk_level, expectedRisk);
    assert.ok(data.review && typeof data.review.confidence_score === "number");
    if (expectedRisk === "green") {
      assert.match(data.disclaimer || "", /not legal advice/i);
    }
    if (expectedCategory === "privacy_notice") {
      assert.ok(data.keep_an_eye_on.some(line => line.includes("Larkfield Market")));
      assert.ok(data.keep_an_eye_on.some(line => /PIPEDA|OPC/i.test(line)));
    }
  }
});

test("POST /mcp exposes Orchestrator and Reviewer tools via JSON-RPC 2.0", async () => {
  const listRes = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })
  });
  assert.equal(listRes.status, 200);
  const listed = await listRes.json();
  const names = listed.result.tools.map(t => t.name);
  assert.deepEqual(names, ["privacylens_orchestrate", "privacylens_review"]);

  const callRes = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "privacylens_orchestrate",
        arguments: { text: "USPS: Your package could not be delivered. Reschedule at usps-trackdelivery[.]com to avoid return." }
      }
    })
  });
  assert.equal(callRes.status, 200);
  const called = await callRes.json();
  assert.equal(called.result.structuredContent.category, "suspicious_message");
  assert.equal(called.result.structuredContent.risk_level, "red");
  assert.equal(called.result.structuredContent.review.status, "Approved");
});

test("POST /api/analyze detects lookalike character swaps, mixed-script homoglyphs, and symbol obfuscation", async () => {
  const spoofCases = [
    ["red", "Sign in at arnazon.com to review your order."],
    ["red", "Check your account at \u0430mazon.com today."],
    ["red", "Visit https://servicecanada.ca@fake-portal.example/login"],
    ["yellow", "Then design and try it (11:00 to noon)-@"]
  ];

  for (const [expectedRisk, text] of spoofCases) {
    const res = await fetch(`${base}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.category, "suspicious_message");
    assert.equal(data.risk_level, expectedRisk);
    assert.ok(data.findings.length >= 1);
  }

  // Ensure normal English words containing "rn" (morning, return, learn) do not trigger false positives
  const normalRes = await fetch(`${base}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "Good morning! Please return your library book whenever you finish learning." })
  });
  const normalData = await normalRes.json();
  assert.equal(normalData.category, "no_issue");
  assert.equal(normalData.risk_level, "green");
});

test("POST /api/analyze rejects empty, non-JSON, and over-long input", async () => {
  const empty = await fetch(`${base}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "   " })
  });
  assert.equal(empty.status, 400);

  const nonJson = await fetch(`${base}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: "hello"
  });
  assert.equal(nonJson.status, 415);

  const tooLong = await fetch(`${base}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: "a".repeat(12050) })
  });
  assert.equal(tooLong.status, 400);
});
