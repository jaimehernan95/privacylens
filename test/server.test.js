const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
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

test("serves the demo, analyzer, and browser scripts", async () => {
  const page = await fetch(`${base}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /PrivacyLens/);
  assert.equal((await fetch(`${base}/analyzer.js`)).status, 200);
  assert.equal((await fetch(`${base}/qr.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/jsQR.js`)).status, 200);
  const health = await fetch(`${base}/healthz`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
});

test("does not serve arbitrary or private files", async () => {
  assert.equal((await fetch(`${base}/.git/config`)).status, 404);
  assert.equal((await fetch(`${base}/server.js`)).status, 404);
  assert.equal((await fetch(`${base}/supabase/examples.sql`)).status, 404);
});

test("keeps /api/examples read-only and reports missing configuration", async () => {
  assert.equal((await fetch(`${base}/api/examples`)).status, 503);
  assert.equal((await fetch(`${base}/api/examples`, { method: "POST" })).status, 405);
});

test("POST /api/analyze classifies all four categories with verified quotes", async () => {
  const cases = [
    ["suspicious_message", "Fictional SMS: Your account will be suspended today. Reply immediately with your social insurance number."],
    ["privacy_notice", "Fictional privacy notice: We collect your name and email address and share information with service providers using appropriate safeguards."],
    ["breach_notice", "Fictional breach notice: Unauthorized access occurred and former staff home addresses may have been exposed."],
    ["no_issue", "Fictional reminder: Your reserved library book is ready at the front desk until Friday at 6 PM."]
  ];

  for (const [expectedCategory, text] of cases) {
    const res = await fetch(`${base}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.category, expectedCategory);
    assert.equal(data.mode, "rule_based");
    assert.ok(Array.isArray(data.findings) && data.findings.length > 0);
    for (const [, quote] of data.findings) {
      assert.ok(text.includes(quote), `Quote not found in input: ${quote}`);
    }
  }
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
