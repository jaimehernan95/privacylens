const samples = {
  scam: {
    index: "01 / 03",
    title: "An urgent message",
    type: "SUSPICIOUS MESSAGE",
    text: "Fictional message: Your service account will be suspended today. To avoid interruption, reply immediately with your social insurance number. This message is an invented example.",
    resultTitle: "A request under pressure",
    summary: "This made-up message asks for sensitive information and creates a sense of urgency.",
    findings: [
      ["Personal information requested", "reply immediately with your social insurance number"],
      ["Urgent language", "Your service account will be suspended today"]
    ],
    noticing: "The message does not explain how the recipient can independently confirm who sent it. This demonstration does not determine whether a real message is safe."
  },
  notice: {
    index: "02 / 03",
    title: "Library card sign-up",
    type: "PRIVACY NOTICE",
    text: "Fictional notice: Lakeside Public Library collects your name, address and email when you sign up for a library card. We share information with service providers that help us operate our card system. We use appropriate safeguards to protect your information.",
    resultTitle: "Information collected",
    summary: "This fictional notice describes information collected for a library card and mentions service providers.",
    findings: [
      ["Information collected", "collects your name, address and email"],
      ["Information sharing", "share information with service providers"],
      ["Protection described", "appropriate safeguards"]
    ],
    noticing: "This short example does not state how long the information is kept or explain what the safeguards are."
  },
  breach: {
    index: "03 / 03",
    title: "A data breach notice",
    type: "BREACH NOTICE",
    text: "Fictional notice: Lakeside Public Library is writing about unauthorized access to an internal system. The social insurance numbers and home addresses of former staff may have been exposed. We are reviewing the incident and will share updates when available.",
    resultTitle: "Information may be exposed",
    summary: "This fictional notice says certain staff information may have been exposed following unauthorized access.",
    findings: [
      ["Incident described", "unauthorized access to an internal system"],
      ["Information potentially exposed", "social insurance numbers and home addresses of former staff may have been exposed"]
    ],
    noticing: "This short example does not state when the incident was discovered. It says information may have been exposed, not that exposure is confirmed."
  }
};

const buttons = document.querySelectorAll(".sample-button");
const setText = (id, value) => { document.getElementById(id).textContent = value; };

function showSample(key) {
  const sample = samples[key];
  setText("source-index", sample.index);
  setText("source-title", sample.title);
  setText("source-text", sample.text);
  setText("result-type", sample.type);
  setText("result-title", sample.resultTitle);
  setText("result-summary", sample.summary);
  setText("noticing", sample.noticing);

  const list = document.getElementById("findings");
  list.replaceChildren();
  for (const [label, quote] of sample.findings) {
    const item = document.createElement("li");
    const heading = document.createElement("strong");
    const quotation = document.createElement("q");
    heading.textContent = label;
    quotation.textContent = quote;
    item.append(heading, quotation);
    list.append(item);
  }
  buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sample === key)));
}

buttons.forEach(button => button.addEventListener("click", event => {
  showSample(button.dataset.sample);
  // For touch and mouse on small screens, bring the answer into view. Keyboard
  // users keep their place and hear the existing live-region announcement.
  if (event.detail > 0 && window.matchMedia("(max-width: 900px)").matches) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("results").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
}));
showSample("scam");

async function loadSharedExamples() {
  if (!["https:", "http:"].includes(location.protocol)) return;
  try {
    const response = await fetch("/api/examples", { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const rows = await response.json();
    const fields = ["index", "title", "type", "text", "resultTitle", "summary", "noticing"];
    if (!Array.isArray(rows) || rows.length !== 3 || new Set(rows.map(row => row.id)).size !== 3) return;
    for (const row of rows) {
      const content = row.content;
      if (!Object.hasOwn(samples, row.id) || !content || !fields.every(field => typeof content[field] === "string" && content[field].length > 0 && content[field].length <= 4000)) return;
      if (!Array.isArray(content.findings) || !content.findings.length || content.findings.length > 10 || !content.findings.every(item => Array.isArray(item) && item.length === 2 && item.every(part => typeof part === "string" && part.length > 0 && part.length <= 1000) && content.text.includes(item[1]))) return;
    }
    for (const row of rows) samples[row.id] = row.content;
    document.getElementById("data-status").textContent = "Using shared examples.";
    showSample(document.querySelector('.sample-button[aria-pressed="true"]').dataset.sample);
  } catch (error) {
    // Keep the prepared local examples when the service cannot be reached.
  }
}

loadSharedExamples();
