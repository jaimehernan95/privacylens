const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const server = require("../server");
let base;

before(async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_PUBLISHABLE_KEY;
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => new Promise(resolve => server.close(resolve)));

test("serves the demo and browser scripts", async () => {
  const page = await fetch(`${base}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /PrivacyLens/);
  assert.equal((await fetch(`${base}/qr.js`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/jsQR.js`)).status, 200);
});

test("does not serve arbitrary or private files", async () => {
  assert.equal((await fetch(`${base}/.git/config`)).status, 404);
  assert.equal((await fetch(`${base}/server.js`)).status, 404);
  assert.equal((await fetch(`${base}/supabase/examples.sql`)).status, 404);
});

test("keeps the API read-only and reports missing configuration", async () => {
  assert.equal((await fetch(`${base}/api/examples`)).status, 503);
  assert.equal((await fetch(`${base}/api/examples`, { method: "POST" })).status, 405);
});
