const fileInput = document.getElementById("file-upload");
const emptyState = document.getElementById("empty-state");
const actionStatus = document.getElementById("action-status");
const resultsBox = document.getElementById("results");
const setText = (id, value) => { document.getElementById(id).textContent = value; };
let currentNextStep = null;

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
  emptyState.hidden = true;
  resultsBox.hidden = false;

  const screen = window.PrivacyLensAnalyzer
    ? window.PrivacyLensAnalyzer.screenFor(card, sourceMeta.text)
    : null;
  if (!screen) return;

  // Colour, icon and label (RAG) appear only for the user's own upload or scan.
  document.getElementById("result-card").className = `result-card risk-${screen.level}`;
  setText("risk-icon", screen.icon);
  setText("risk-label", screen.label);

  setText("result-title", screen.headline);

  const what = sourceMeta.filename ? `${screen.what_is_it} (file: ${sourceMeta.filename})` : screen.what_is_it;
  setText("part-what", what);
  const quoteEl = document.getElementById("part-quote");
  const missingEl = document.getElementById("part-quote-missing");
  quoteEl.textContent = screen.quote || "";
  quoteEl.hidden = !screen.quote;
  missingEl.hidden = Boolean(screen.quote);

  setText("part-suspicious", screen.suspicious);
  setText("part-now", screen.do_now);
  setText("part-later", screen.keep_an_eye_on);
  const reportEl = document.getElementById("part-report");
  reportEl.replaceChildren(...screen.report.map(line => {
    const span = document.createElement("span");
    span.className = "report-item";
    span.textContent = line;
    return span;
  }));
  reportEl.hidden = !screen.report.length;

  renderNextStep(screen.next_step);

  setText("result-footnote", `${screen.disclaimer} Nothing you upload is stored.`);

  setText("source-label", sourceMeta.label || "SOURCE TEXT — SAMPLE");
  setText("source-index", sourceMeta.index || "");
  setText("source-title", sourceMeta.title || "Uploaded text");
  setText("source-text", sourceMeta.text);
  setText("source-note", "Checked on demand; not stored on our server.");
}

async function analyzeAndShow(rawText, title, label = "UPLOADED TEXT", source = "upload", filename = "") {
  const cleaned = window.PrivacyLensAnalyzer
    ? window.PrivacyLensAnalyzer.cleanInput(rawText)
    : String(rawText || "").replace(/^\uFEFF/, "").trim();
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

window.PrivacyLensApp = { analyzeAndShow };

function renderNextStep(nextStep) {
  currentNextStep = nextStep || null;
  const section = document.getElementById("next-step");
  const result = document.getElementById("next-step-result");
  const safeBtn = document.getElementById("next-safe");
  const alreadyBtn = document.getElementById("next-already");
  if (!section || !safeBtn || !alreadyBtn || !result) return;

  result.hidden = true;
  result.textContent = "";
  safeBtn.setAttribute("aria-pressed", "false");
  alreadyBtn.setAttribute("aria-pressed", "false");

  if (!currentNextStep?.safe || !currentNextStep?.already) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  setText("next-step-prompt", currentNextStep.prompt || "What will you do next?");
  safeBtn.textContent = currentNextStep.safe.label;
  alreadyBtn.textContent = currentNextStep.already.label;
}

function chooseNextStep(choice) {
  if (!currentNextStep?.[choice]) return;
  const result = document.getElementById("next-step-result");
  document.getElementById("next-safe").setAttribute("aria-pressed", String(choice === "safe"));
  document.getElementById("next-already").setAttribute("aria-pressed", String(choice === "already"));
  result.hidden = false;
  result.textContent = currentNextStep[choice].followup;
}

function resetCheck() {
  emptyState.hidden = false;
  resultsBox.hidden = true;
  currentNextStep = null;
  actionStatus.textContent = "Your reviewed result will appear here as soon as you upload a fictional file or image, scan with the camera, or try one of the examples below.";
  document.querySelectorAll(".example-chip").forEach(chip => chip.setAttribute("aria-pressed", "false"));
  scrollToEl(document.getElementById("workspace"));
}

async function handleFile(file) {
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
    return;
  }

  if (isImage) {
    if (file.size > 8 * 1024 * 1024) {
      emptyState.hidden = false;
      resultsBox.hidden = true;
      actionStatus.textContent = "Image is too large (limit is 8 MB). Crop or use a smaller screenshot.";
      scrollToEl(document.getElementById("workspace"));
      return;
    }
    if (!window.PrivacyLensOCR) {
      emptyState.hidden = false;
      resultsBox.hidden = true;
      actionStatus.textContent = "On-device text reader is unavailable. Please refresh and try again.";
      scrollToEl(document.getElementById("workspace"));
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
        return;
      }
      await analyzeAndShow(text, file.name, "IMAGE TEXT SCAN", "upload", file.name);
    } catch (error) {
      emptyState.hidden = false;
      resultsBox.hidden = true;
      actionStatus.textContent = "Could not read text from that image. Try a clearer screenshot or a text file.";
    }
    return;
  }

  if (!isTextFile || file.size > 128000) {
    emptyState.hidden = false;
    resultsBox.hidden = true;
    actionStatus.textContent = "Choose a fictional screenshot/photo (under 8 MB) or text file (TXT, MD, HTML, CSV under 128 KB).";
    scrollToEl(document.getElementById("workspace"));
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
}

fileInput.addEventListener("click", () => {
  fileInput.value = "";
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  fileInput.value = "";
  await handleFile(file);
});

emptyState.addEventListener("click", event => {
  if (event.target.closest("button")) return;
  fileInput.click();
});

["dragenter", "dragover"].forEach(type => {
  emptyState.addEventListener(type, event => {
    event.preventDefault();
    emptyState.classList.add("is-dragover");
  });
});
["dragleave", "drop"].forEach(type => {
  emptyState.addEventListener(type, event => {
    event.preventDefault();
    emptyState.classList.remove("is-dragover");
  });
});
emptyState.addEventListener("drop", async event => {
  const file = event.dataTransfer?.files?.[0];
  await handleFile(file);
});

document.querySelectorAll(".example-chip").forEach(chip => {
  chip.setAttribute("aria-pressed", "false");
  chip.addEventListener("click", async event => {
    event.stopPropagation();
    const sample = window.PrivacyLensSamples?.[chip.dataset.example];
    if (!sample) return;
    document.querySelectorAll(".example-chip").forEach(other => {
      other.setAttribute("aria-pressed", String(other === chip));
    });
    await analyzeAndShow(sample.text, sample.title, "FICTIONAL EXAMPLE", "example");
  });
});

const checkAnother = document.getElementById("check-another");
if (checkAnother) checkAnother.addEventListener("click", resetCheck);

const nextSafe = document.getElementById("next-safe");
const nextAlready = document.getElementById("next-already");
if (nextSafe) nextSafe.addEventListener("click", () => chooseNextStep("safe"));
if (nextAlready) nextAlready.addEventListener("click", () => chooseNextStep("already"));
