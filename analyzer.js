(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PrivacyLensAnalyzer = factory();
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const MAX_LENGTH = 12000;

  function findQuote(text, pattern) {
    const match = text.match(pattern);
    if (!match || !match[0]) return null;
    const idx = match.index;
    const start = Math.max(0, text.lastIndexOf(".", idx) + 1, text.lastIndexOf("\n", idx) + 1);
    let end = text.indexOf(".", idx + match[0].length);
    const nl = text.indexOf("\n", idx + match[0].length);
    if (nl !== -1 && (end === -1 || nl < end)) end = nl;
    if (end === -1) end = text.length;
    const sentence = text.slice(start, end).trim();
    if (sentence.length > 0 && sentence.length <= 160 && text.includes(sentence)) return sentence;
    const snippet = match[0].trim();
    return snippet && text.includes(snippet) ? snippet : null;
  }

  function addUnique(list, label, quote, text) {
    if (!quote || !text.includes(quote)) return;
    if (list.some(item => item[0] === label && item[1] === quote)) return;
    list.push([label, quote]);
  }

  function analyzeText(rawText) {
    const text = String(rawText || "").replace(/^\uFEFF/, "").trim();
    if (!text) return { error: "Please provide fictional text to check." };
    if (text.length > MAX_LENGTH) return { error: "Text is too long (limit is 12,000 characters)." };

    const findings = [];
    const sensitivePatterns = [
      ["Social Insurance Number mentioned", /\b(social insurance number|sin)\b/i],
      ["Password or passcode mentioned", /\b(password|passcode|pin code|one-time code)\b/i],
      ["Banking or card details mentioned", /\b(bank account|routing number|transit number|credit card|debit card|card number|cvv)\b/i],
      ["Government ID or health card mentioned", /\b(passport|driver'?s licen[cs]e|health card|government id)\b/i],
      ["Personal contact details mentioned", /\b(home address|residential address|date of birth|email address|electronic mail|phone number|your name)\b/i]
    ];

    const scamSignals = [
      ["Urgent deadline or pressure", /\b(immediately|within \d+ hours|suspended today|final notice|urgent action|act now|expires today)\b/i],
      ["Threat or penalty language", /\b(warrant|arrest|legal action|account will be suspended|avoid interruption|penalty|frozen)\b/i],
      ["Link or payment request", /(https?:\/\/\S+|www\.\S+|\b(click the link|gift card|e-transfer|pay a fee|delivery fee|verify your account|reply immediately)\b)/i]
    ];

    const breachSignals = [
      ["Security incident described", /\b(unauthorized access|data breach|security incident|cyberattack|ransomware|compromised)\b/i],
      ["Possible or confirmed data exposure", /\b(may have been exposed|were exposed|was exposed|potentially exposed|impacted records|data was taken)\b/i]
    ];

    const noticeSignals = [
      ["Data collection described", /\b(collects? your|collection, use|personal information|privacy notice|privacy policy|terms and conditions|cardholder acknowledges)\b/i],
      ["Information sharing described", /\b(share information with|third-party|service providers|disclos(e|ure) to)\b/i],
      ["Protection wording", /\b(appropriate safeguards|reasonable safeguards|protect your information|security measures)\b/i]
    ];

    const matchedSensitive = [];
    for (const [label, regex] of sensitivePatterns) {
      const q = findQuote(text, regex);
      if (q) matchedSensitive.push([label, q]);
    }

    const matchedScam = [];
    for (const [label, regex] of scamSignals) {
      const q = findQuote(text, regex);
      if (q) matchedScam.push([label, q]);
    }

    const matchedBreach = [];
    for (const [label, regex] of breachSignals) {
      const q = findQuote(text, regex);
      if (q) matchedBreach.push([label, q]);
    }

    const matchedNotice = [];
    for (const [label, regex] of noticeSignals) {
      const q = findQuote(text, regex);
      if (q) matchedNotice.push([label, q]);
    }

    const hasLinkOnly = /^https?:\/\/\S+$/i.test(text);

    if (matchedBreach.length > 0) {
      for (const [l, q] of matchedBreach) addUnique(findings, l, q, text);
      for (const [l, q] of matchedSensitive) addUnique(findings, l, q, text);
      const missing = [];
      if (!/\b(discovered|detected|learned on|identified on|date)\b/i.test(text)) missing.push("when the incident was discovered");
      if (!/\b(confirmed|verified)\b/i.test(text) && /\bmay have\b/i.test(text)) missing.push("whether exposure is confirmed (it says 'may have')");
      return {
        category: "breach_notice",
        type: "BREACH NOTICE",
        resultTitle: "Possible data exposure described",
        summary: "This text describes a security incident or possible exposure of personal information.",
        findings,
        noticing: missing.length
          ? `This text does not clearly state ${missing.join(" or ")}. Check the quotes carefully and verify through official channels.`
          : "Review which details are mentioned and follow up directly with the organization using a trusted contact method.",
        mode: "rule_based"
      };
    }

    if (matchedScam.length >= 2 || (matchedScam.length >= 1 && matchedSensitive.length >= 1) || hasLinkOnly) {
      for (const [l, q] of matchedSensitive) addUnique(findings, l, q, text);
      for (const [l, q] of matchedScam) addUnique(findings, l, q, text);
      if (hasLinkOnly) addUnique(findings, "Web address scanned", text, text);
      return {
        category: "suspicious_message",
        type: "SUSPICIOUS MESSAGE",
        resultTitle: hasLinkOnly ? "Unverified link found" : "Signs of pressure or a sensitive request",
        summary: hasLinkOnly
          ? "This scan contains a web address. Review the domain carefully before visiting it."
          : "This text shows signs often seen in suspicious messages, such as urgency, a link, or a request for sensitive details.",
        findings,
        noticing: "Avoid clicking links or replying directly. If you think this might be from a real organization, look up their official website or phone number yourself. This demo check cannot confirm whether a real message is safe.",
        mode: "rule_based"
      };
    }

    if (matchedNotice.length >= 2 || (matchedNotice.length >= 1 && matchedSensitive.length >= 1)) {
      for (const [l, q] of matchedNotice) addUnique(findings, l, q, text);
      for (const [l, q] of matchedSensitive) addUnique(findings, l, q, text);
      const missing = [];
      if (!/\b(retain|retention|kept for|keep your|delete|destroy|years|months)\b/i.test(text)) missing.push("how long information is kept");
      if (/\bappropriate safeguards\b/i.test(text)) missing.push("what 'appropriate safeguards' specifically means");
      return {
        category: "privacy_notice",
        type: "PRIVACY NOTICE",
        resultTitle: "How information is collected and shared",
        summary: "This text reads like a privacy notice or terms describing how personal information is collected or shared.",
        findings,
        noticing: missing.length
          ? `This text does not clearly explain ${missing.join(" or ")}.`
          : "Check who your information is shared with and how you can ask questions or update your preferences.",
        mode: "rule_based"
      };
    }

    const preview = text.length <= 140 ? text : text.slice(0, 140).trim();
    addUnique(findings, "Text reviewed", preview, text);
    for (const [l, q] of matchedSensitive) addUnique(findings, l, q, text);

    return {
      category: "no_issue",
      type: "NO ISSUE SPOTTED",
      resultTitle: "No common privacy warning signs spotted",
      summary: "This text does not match common patterns for a suspicious request, privacy policy, or breach notice.",
      findings,
      noticing: "No common warning signs were found by this demo check, but automated checks can miss context. Always review who sent a message before replying or sharing personal details.",
      mode: "rule_based"
    };
  }

  function validateAiOutput(ai, inputText) {
    if (!ai || typeof ai !== "object") return null;
    const allowed = {
      suspicious_message: "SUSPICIOUS MESSAGE",
      privacy_notice: "PRIVACY NOTICE",
      breach_notice: "BREACH NOTICE",
      no_issue: "NO ISSUE SPOTTED"
    };
    if (!Object.hasOwn(allowed, ai.category)) return null;
    if (typeof ai.resultTitle !== "string" || !ai.resultTitle.trim()) return null;
    if (typeof ai.summary !== "string" || !ai.summary.trim()) return null;
    if (typeof ai.noticing !== "string" || !ai.noticing.trim()) return null;
    const rawFindings = Array.isArray(ai.findings) ? ai.findings : [];
    const verified = [];
    let dropped = 0;
    for (const item of rawFindings) {
      if (
        Array.isArray(item) &&
        item.length === 2 &&
        typeof item[0] === "string" && item[0].trim() &&
        typeof item[1] === "string" && item[1].trim() &&
        inputText.includes(item[1].trim())
      ) {
        verified.push([item[0].trim(), item[1].trim()]);
      } else {
        dropped += 1;
      }
    }
    return {
      category: ai.category,
      type: allowed[ai.category],
      resultTitle: ai.resultTitle.trim(),
      summary: ai.summary.trim(),
      findings: verified,
      noticing: ai.noticing.trim(),
      unverifiedCount: dropped,
      mode: "live_ai"
    };
  }

  return { MAX_LENGTH, analyzeText, validateAiOutput };
}));
