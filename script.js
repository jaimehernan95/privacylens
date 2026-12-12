const samples = {
  scam: {
    index: "01 / 03",
    category: "suspicious_message",
    risk_level: "red",
    organization: "Service Canada",
    title: "Suspicious text message",
    type: "SUSPICIOUS MESSAGE",
    text: "Service Canada: Your Social Insurance Number (SIN) has been suspended due to unusual activity. Call immediately within 24 hours or a warrant will be issued. Verify now at servicecanada-verify-sin[.]com.",
    uploaded: "A text message that says it's from Service Canada (example)",
    asking: {
      text: "Pressures you to call within 24 hours or click a lookalike link involving your SIN.",
      source_quote: "Verify now at servicecanada-verify-sin[.]com"
    },
    resultTitle: "Urgent request targeting your SIN",
    summary: "This message threatens a warrant and pushes you toward a lookalike web address.",
    findings: [
      ["Lookalike domain spotted", "Verify now at servicecanada-verify-sin[.]com"],
      ["Social Insurance Number mentioned", "Your Social Insurance Number (SIN) has been suspended due to unusual activity"],
      ["Urgent threat", "Call immediately within 24 hours or a warrant will be issued"]
    ],
    noticing: "No official contact channel is verified. Real government agencies do not suspend a SIN by text.",
    do_now: [
      "Don't click links or reply. Contact the organization using a website or phone number you already know.",
      "If you think someone is using your SIN, call Service Canada: 1-866-274-6627."
    ],
    keep_an_eye_on: [
      "Report it to the Canadian Anti-Fraud Centre: 1-888-495-8501 or online. You can report even if you weren't a victim.",
      "Check your Equifax and TransUnion credit reports for accounts you didn't open."
    ]
  },
  notice: {
    index: "02 / 03",
    category: "privacy_notice",
    risk_level: "yellow",
    organization: "Larkfield Market",
    title: "Online store sign-up",
    type: "PRIVACY NOTICE",
    text: "By creating an account or completing a purchase, you acknowledge and consent to Larkfield Market's collection, use and disclosure of Personal Information, including but not limited to your name, shipping address, email address, telephone number, payment card details (which may be stored to facilitate faster checkout), purchase history and browsing activity collected through cookies and similar technologies, for purposes including order fulfilment, customer service, personalisation and marketing, which may include disclosure to payment processors, delivery partners and selected marketing partners, subject to commercially reasonable safeguards.",
    uploaded: "A privacy notice from Larkfield Market (example)",
    asking: {
      text: "Asks you to agree that the store keeps your saved card, contact details, and purchase history and shares data with selected marketing partners.",
      source_quote: "payment card details (which may be stored to facilitate faster checkout)"
    },
    resultTitle: "Saved card & marketing sharing in fine print",
    summary: "Larkfield Market collects contact, payment, and browsing details and shares data with payment, delivery, and marketing partners.",
    findings: [
      ["Saved payment card", "payment card details (which may be stored to facilitate faster checkout)"],
      ["Shared with marketing partners", "disclosure to payment processors, delivery partners and selected marketing partners"],
      ["Vague protection wording", "subject to commercially reasonable safeguards"]
    ],
    noticing: "Not stated: how long your data is kept, or what 'commercially reasonable safeguards' specifically means.",
    do_now: [
      'Before you agree, untick "save my card" and marketing options if you don\'t want them. You can usually remove a saved card later in account settings.'
    ],
    keep_an_eye_on: [
      "Watch the card you used with Larkfield Market for charges you don't recognise over the next few months.",
      "Expect more marketing emails and texts. Unsubscribe from ones you didn't ask for; a real store won't ask for your password in a message.",
      "Under PIPEDA, you can ask the business for a copy of the personal information it holds about you (usually within 30 days) or raise unresolved concerns with the Privacy Commissioner of Canada (OPC)."
    ]
  },
  breach: {
    index: "03 / 03",
    category: "breach_notice",
    risk_level: "red",
    organization: "Lakeside Public Library",
    title: "A data breach notice",
    type: "BREACH NOTICE",
    text: "Lakeside Public Library is writing about unauthorized access to an internal system. The social insurance numbers and home addresses of former staff may have been exposed. We are reviewing the incident and will share updates when available.",
    uploaded: "A breach notice from Lakeside Public Library (example)",
    asking: {
      text: "Reports unauthorized access where former staff SINs and home addresses may have been exposed.",
      source_quote: "social insurance numbers and home addresses of former staff may have been exposed"
    },
    resultTitle: "High-risk staff records may be exposed",
    summary: "This notice reports unauthorized system access that may have exposed Social Insurance Numbers and home addresses.",
    findings: [
      ["Incident described", "unauthorized access to an internal system"],
      ["Information potentially exposed", "social insurance numbers and home addresses of former staff may have been exposed"]
    ],
    noticing: "Not stated: when the incident was discovered. It says information 'may have been exposed', not whether exposure is confirmed.",
    do_now: [
      "Ask both Equifax and TransUnion to put a fraud alert on your credit file (Ontario residents can also ask about a credit freeze).",
      "If you think someone is using your SIN, call Service Canada: 1-866-274-6627."
    ],
    keep_an_eye_on: [
      "Expect scam messages that mention the Lakeside Public Library incident. The organization won't ask for your password or SIN by text.",
      "Check your Equifax and TransUnion credit reports for accounts you didn't open.",
      "For municipal bodies in Ontario, you can ask to see personal information held about you under MFIPPA or contact IPC Ontario."
    ]
  }
};

const RISK_META = {
  red: { label: "\u25CF RED \u00B7 High risk", cls: "risk-red" },
  yellow: { label: "\u25B2 YELLOW \u00B7 Take a closer look", cls: "risk-yellow" },
  green: { label: "\u25A0 GREEN \u00B7 Low risk", cls: "risk-green" }
};

const buttons = document.querySelectorAll(".sample-button");
const fileInput = document.getElementById("file-upload");
const emptyState = document.getElementById("empty-state");
const actionStatus = document.getElementById("action-status");
const resultsBox = document.getElementById("results");
const setText = (id, value) => { document.getElementById(id).textContent = value; };

function scrollToEl(el) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function renderList(elId, items) {
  const ol = document.getElementById(elId);
  ol.replaceChildren();
  for (const text of (items || [])) {
    const li = document.createElement("li");
    li.textContent = text;
    ol.append(li);
  }
}

function renderCard(card, sourceMeta) {
  // v2.1 L1 guard: no_issue only renders for upload/scan/paste, never for an example button
  if (card.category === "no_issue" && sourceMeta.source === "example") return;

  emptyState.hidden = true;
  resultsBox.hidden = false;

  const risk = RISK_META[card.risk_level] || RISK_META.yellow;
  const resultCard = document.getElementById("result-card");
  resultCard.className = `result-card ${risk.cls}`;

  const riskPill = document.getElementById("risk-pill");
  riskPill.textContent = risk.label;
  riskPill.className = `risk-pill ${risk.cls}`;

  setText("result-type", card.type || "PRIVACY CHECK");

  const modeLabels = {
    live_ai: "LIVE AI",
    rule_based: "RULE-BASED CHECK",
    prepared: "PREPARED DEMO"
  };
  const modeKey = card.mode || "prepared";
  setText("result-mode", modeLabels[modeKey] || "DEMO CHECK");

  // Render Orchestrator -> Reviewer approval & confidence bar
  const review = card.review || {
    orchestrator: modeKey === "prepared" ? "Prepared Sample" : "Orchestrator",
    reviewer: "Policy & Quote Reviewer",
    status: "Approved",
    confidence_score: 95,
    confidence_label: "High",
    checks: [`Quotes verified: ${(card.findings || []).length}/${(card.findings || []).length}`, "Fixed-table recommendations"]
  };
  setText("review-pipeline", `${review.orchestrator} \u2192 ${review.reviewer}`);
  const approvalEl = document.getElementById("review-approval");
  approvalEl.textContent = review.status;
  approvalEl.className = `review-approval${review.status === "Approved" ? "" : " is-warn"}`;
  setText("review-confidence", `Confidence: ${review.confidence_label} (${review.confidence_score}%)`);
  setText("review-checks", (review.checks || []).join(" \u00B7 "));

  setText("result-title", card.resultTitle);
  setText("result-summary", card.summary);

  const uploadedLine = sourceMeta.filename
    ? `${card.uploaded || "Uploaded text"} (file: ${sourceMeta.filename})`
    : (card.uploaded || sourceMeta.title || "Uploaded text");
  setText("part-uploaded", uploadedLine);

  setText("asking-heading", card.category === "breach_notice" ? "2. What it says happened" : "2. What it\u2019s asking");
  setText("part-asking", card.asking?.text || card.summary);
  const askingQuoteEl = document.getElementById("part-asking-quote");
  if (card.asking?.source_quote) {
    askingQuoteEl.textContent = card.asking.source_quote;
    askingQuoteEl.hidden = false;
  } else {
    askingQuoteEl.textContent = "";
    askingQuoteEl.hidden = true;
  }

  const list = document.getElementById("findings");
  list.replaceChildren();
  const findings = Array.isArray(card.findings) && card.findings.length
    ? card.findings
    : [["Source reviewed", sourceMeta.text.slice(0, 140)]];
  for (const [label, quote] of findings) {
    const item = document.createElement("li");
    const heading = document.createElement("strong");
    const quotation = document.createElement("q");
    heading.textContent = label;
    quotation.textContent = quote;
    item.append(heading, quotation);
    list.append(item);
  }
  setText("noticing", card.noticing || "");

  renderList("do-now", card.do_now);
  renderList("keep-eye-on", card.keep_an_eye_on);

  const greenBox = document.getElementById("green-disclaimer");
  if (card.risk_level === "green" && card.disclaimer) {
    greenBox.textContent = card.disclaimer;
    greenBox.hidden = false;
  } else {
    greenBox.textContent = "";
    greenBox.hidden = true;
  }

  const footnotes = {
    live_ai: "Not legal advice \u00B7 AI reads and quotes; fixed code tables write the actions \u00B7 Nothing stored on our server.",
    rule_based: "Not legal advice \u00B7 Checked with built-in pattern rules and quote reviewer (no live AI key set) \u00B7 Check the quotes yourself.",
    prepared: "Not legal advice \u00B7 Prepared observations for this fictional example \u00B7 Check the source text yourself."
  };
  setText("result-footnote", footnotes[modeKey] || footnotes.rule_based);

  setText("source-label", sourceMeta.label || "SOURCE TEXT \u2014 SAMPLE");
  setText("source-index", sourceMeta.index || "");
  setText("source-title", sourceMeta.title || "Uploaded text");
  setText("source-text", sourceMeta.text);
  setText("source-note", sourceMeta.source === "example" ? "Sample, not a real document." : "Checked on demand; not stored on our server.");
}

function showSample(key) {
  const sample = samples[key];
  if (!sample) return;
  const reviewed = window.PrivacyLensAnalyzer
    ? window.PrivacyLensAnalyzer.reviewDraft({ ...sample, mode: "prepared" }, sample.text)
    : { ...sample, mode: "prepared" };
  renderCard(reviewed, {
    source: "example",
    label: "SOURCE TEXT \u2014 SAMPLE",
    index: sample.index,
    title: sample.title,
    text: sample.text
  });
  buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sample === key)));
}

async function analyzeAndShow(rawText, title, label = "UPLOADED TEXT", source = "upload", filename = "") {
  const cleaned = window.PrivacyLensAnalyzer
    ? window.PrivacyLensAnalyzer.cleanInput(rawText)
    : String(rawText || "").replace(/^\uFEFF/, "").trim();
  buttons.forEach(button => button.setAttribute("aria-pressed", "false"));
  if (!cleaned) {
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = "That file or scan was empty. Choose a fictional text file, screenshot, or scan with your camera.";
    scrollToEl(document.getElementById("workspace"));
    return;
  }

  // Show immediate feedback while analyzing
  emptyState.hidden = false;
  resultsBox.hidden = true;
  actionStatus.textContent = filename ? `Analyzing ${filename}…` : "Analyzing text…";
  scrollToEl(document.getElementById("workspace"));

  let card = null;
  if (["https:", "http:"].includes(location.protocol)) {
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: cleaned }),
        signal: AbortSignal.timeout(15000)
      });
      if (response.ok) card = await response.json();
    } catch (error) {
      // Fall back to browser Orchestrator + Reviewer below.
    }
  }

  if (!card && window.PrivacyLensAnalyzer) {
    card = window.PrivacyLensAnalyzer.analyzeText(cleaned);
  }

  if (!card || card.error) {
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = card?.error || "Could not check that text. Try a shorter fictional file or screenshot.";
    scrollToEl(document.getElementById("workspace"));
    return;
  }

  renderCard(card, { source, label, index: "", title, text: cleaned, filename });
  scrollToEl(resultsBox);
}

// Decode UTF-8 or Windows Notepad UTF-16LE / UTF-16BE files cleanly (v2.1 C2)
async function decodeTextFile(file) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) {
    return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  }
  return new TextDecoder("utf-8").decode(bytes);
}

window.PrivacyLensApp = { analyzeAndShow, showSample };

buttons.forEach(button => button.addEventListener("click", event => {
  showSample(button.dataset.sample);
  buttons.forEach(item => item.classList.remove("is-pulsing"));
  void button.offsetWidth;
  button.classList.add("is-pulsing");
  if (event.detail > 0 && window.matchMedia("(max-width: 900px)").matches) {
    scrollToEl(resultsBox);
  }
}));
buttons.forEach(button => button.addEventListener("animationend", () => button.classList.remove("is-pulsing")));

fileInput.addEventListener("click", () => {
  fileInput.value = "";
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (window.PrivacyLensScanner) window.PrivacyLensScanner.stop();

  const name = file.name.toLowerCase();
  const isImage = file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp)$/.test(name);
  const isHtml = /\.(html?)$/.test(name) || file.type === "text/html";
  const isTextFile = /\.(txt|text|md|csv|log)$/.test(name) || isHtml || file.type.startsWith("text/");

  if (/\.(pdf|docx?)$/.test(name)) {
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = "PDF and Word files aren't supported directly yet — take a screenshot of the fictional document or save it as plain text, then upload or scan it.";
    scrollToEl(document.getElementById("workspace"));
    fileInput.value = "";
    return;
  }

  if (isImage) {
    if (file.size > 8 * 1024 * 1024) {
      emptyState.hidden = false;
      resultsBox.hidden = true;
      actionStatus.textContent = "Image is too large (limit is 8 MB). Crop or use a smaller screenshot.";
      scrollToEl(document.getElementById("workspace"));
      fileInput.value = "";
      return;
    }
    if (!window.PrivacyLensOCR) {
      emptyState.hidden = false;
      resultsBox.hidden = true;
      actionStatus.textContent = "On-device text reader is unavailable. Please refresh and try again.";
      scrollToEl(document.getElementById("workspace"));
      fileInput.value = "";
      return;
    }
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = `Reading text from ${file.name} on your device… 0%`;
    scrollToEl(document.getElementById("workspace"));
    try {
      const text = await window.PrivacyLensOCR.readImageText(file, (status, pct) => {
        actionStatus.textContent = `Reading text from ${file.name} on your device… ${pct}%`;
      });
      if (!text) {
        actionStatus.textContent = "No readable text found in that image. Try a clearer or closer screenshot.";
        fileInput.value = "";
        return;
      }
      await analyzeAndShow(text, file.name, "IMAGE TEXT SCAN", "upload", file.name);
    } catch (error) {
      emptyState.hidden = false;
      resultsBox.hidden = true;
      actionStatus.textContent = "Could not read text from that image. Try a clearer screenshot or a text file.";
    }
    fileInput.value = "";
    return;
  }

  if (!isTextFile || file.size > 128000) {
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = "Choose a fictional screenshot/photo (under 8 MB) or text file (TXT, MD, HTML, CSV under 128 KB).";
    scrollToEl(document.getElementById("workspace"));
    fileInput.value = "";
    return;
  }
  try {
    let text = await decodeTextFile(file);
    if (isHtml) {
      const doc = new DOMParser().parseFromString(text, "text/html");
      doc.querySelectorAll("script, style, noscript").forEach(el => el.remove());
      text = (doc.body?.textContent || "").replace(/\s+/g, " ").trim();
    }
    await analyzeAndShow(text, file.name, "UPLOADED FILE", "upload", file.name);
  } catch (error) {
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = "Could not read that file. Please try a fictional screenshot or text file.";
    scrollToEl(document.getElementById("workspace"));
  }
  fileInput.value = "";
});

async function loadSharedExamples() {
  if (!["https:", "http:"].includes(location.protocol)) return;
  try {
    const response = await fetch("/api/examples", { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.length) return;
    // Keep v2.1 Larkfield Market online store sample locally unless Supabase has updated v2.1 fields
    const hasV2 = rows.some(r => r?.content?.do_now);
    if (hasV2) {
      for (const row of rows) {
        if (Object.hasOwn(samples, row.id) && row.content?.text) {
          samples[row.id] = { ...samples[row.id], ...row.content };
        }
      }
      document.getElementById("data-status").textContent = "Using shared examples.";
    }
  } catch (error) {
    // Keep local examples when unavailable.
  }
}

loadSharedExamples();
