const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeText, reviewDraft, screenFor } = require("../analyzer.js");

test("result screen uses fixed spec labels and headlines", () => {
  const sms = "Canada Post: Your package could not be delivered. Pay a delivery fee within 24 hours. Enter your credit card number at canadapost-redeliver[.]com";
  const red = screenFor(analyzeText(sms), sms);
  assert.equal(red.label, "HIGH RISK");
  assert.equal(red.icon, "!");
  assert.equal(red.headline, "Don’t reply. Act now.");
  assert.match(red.report.join(" "), /1-888-495-8501/);

  const clean = "Hi Sam, are we still on for coffee on Saturday?";
  const green = screenFor(analyzeText(clean), clean);
  assert.equal(green.label, "NO WARNING SIGNS FOUND");
  assert.equal(green.do_now, "Nothing urgent.");
  assert.match(green.disclaimer, /Not legal advice/);
  assert.equal(red.next_step.safe.label, "I will not reply or click");
  assert.equal(green.next_step.safe.label, "I will still check another way");
});

test("result screen offers a category-aware next step", () => {
  const notice = "By creating an account, you consent to Larkfield Market's collection of your name, shipping address, payment card details (stored for faster checkout) and disclosure to selected marketing partners, subject to commercially reasonable safeguards.";
  const breach = "Lakeside Public Library is writing about unauthorized access. Former staff social insurance numbers and home addresses may have been exposed.";
  assert.equal(screenFor(analyzeText(notice), notice).next_step.already.label, "I already signed up");
  assert.equal(screenFor(analyzeText(breach), breach).next_step.safe.label, "I will not reply to messages about this");
});

test("quotes that don't match the upload show as unverified", () => {
  const text = "Your SIN was suspended. Call immediately within 24 hours.";
  const reviewed = reviewDraft({
    category: "suspicious_message", risk_level: "red", uploaded: "A message",
    asking: { text: "x", source_quote: "a quote that is not in the text" },
    findings: [["Urgent threat", "Call immediately within 24 hours"]]
  }, text);
  assert.equal(screenFor(reviewed, text).quote, null);
});

test("a failed check never shows green", () => {
  const text = "Hello there.";
  const reviewed = reviewDraft({
    category: "no_issue", risk_level: "green", uploaded: "A message",
    asking: { text: "x", source_quote: null },
    findings: [["Made up", "not in the upload"]]
  }, text);
  assert.notEqual(reviewed.risk_level, "green");
  assert.notEqual(screenFor(reviewed, text).level, "green");
});
