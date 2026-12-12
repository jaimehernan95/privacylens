// How it works page: shows fictional examples as a neutral preview.
// No risk colour, icon or label here; those only appear for a real upload or scan.
(function () {
  const samples = window.PrivacyLensSamples || {};
  const tabs = document.querySelectorAll(".demo-tab");
  const setText = (id, value) => { document.getElementById(id).textContent = value || ""; };

  function show(key) {
    const sample = samples[key];
    if (!sample || !window.PrivacyLensAnalyzer) return;
    const reviewed = window.PrivacyLensAnalyzer.reviewDraft({ ...sample, mode: "prepared" }, sample.text);
    const screen = window.PrivacyLensAnalyzer.screenFor(reviewed, sample.text);

    setText("demo-source-title", sample.title);
    setText("demo-source-text", sample.text);
    setText("demo-what", screen.what_is_it);
    const quote = document.getElementById("demo-quote");
    quote.textContent = screen.quote || "";
    quote.hidden = !screen.quote;
    setText("demo-suspicious", screen.suspicious);
    setText("demo-now", screen.do_now);
    setText("demo-later", screen.keep_an_eye_on);
    tabs.forEach(tab => tab.setAttribute("aria-pressed", String(tab.dataset.sample === key)));
  }

  tabs.forEach(tab => tab.addEventListener("click", () => show(tab.dataset.sample)));

  async function loadSharedExamples() {
    if (!["https:", "http:"].includes(location.protocol)) return;
    try {
      const response = await fetch("/api/examples", { signal: AbortSignal.timeout(6000) });
      if (!response.ok) return;
      const rows = await response.json();
      if (!Array.isArray(rows) || !rows.some(r => r?.content?.do_now)) return;
      for (const row of rows) {
        if (Object.hasOwn(samples, row.id) && row.content?.text) {
          samples[row.id] = { ...samples[row.id], ...row.content };
        }
      }
      const active = document.querySelector('.demo-tab[aria-pressed="true"]');
      show(active ? active.dataset.sample : "scam");
    } catch (error) {
      // Keep local examples when unavailable.
    }
  }

  show("scam");
  loadSharedExamples();
}());
