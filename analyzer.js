(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PrivacyLensAnalyzer = factory();
}(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const MAX_LENGTH = 12000;

  const GREEN_DISCLAIMER =
    "Low risk based on the patterns this tool knows today. This is not legal advice and doesn't confirm the message or document is safe. If something feels off, contact the organization using a phone number or website you already trust.";

  const LINK_RE = /(https?:\/\/\S+|www\.\S+|\b[a-z0-9-]+(?:\.|\[\.\]|\(\.\))(?:com|ca|net|org|info|top|xyz|shop|online|site|app)(?:\/\S*)?)/i;
  const LOOKALIKE_RE = /\b(usps|canadapost|purolator|fedex|ups|dhl|amazon|cra|servicecanada|interac)[a-z]*-[a-z0-9-]+(?:\.|\[\.\]|\(\.\))[a-z]{2,}\b/i;
  const DELIVERY_RE = /\b(could not be delivered|delivery attempt|missed delivery|reschedule|redeliver|customs fee|package is on hold|update your address)\b/i;
  const URGENCY_RE = /\b(immediately|within 24 hours|within \d+ hours|suspended today|final notice|urgent action|act now|expires today|to avoid return|last chance|today only|will be returned)\b/i;
  const THREAT_RE = /\b(warrant|arrest|legal action|account will be suspended|avoid interruption|penalty|frozen)\b/i;
  const PAY_OR_CLICK_RE = /\b(click the link|gift card|e-transfer|pay a fee|delivery fee|verify your account|reply immediately)\b/i;
  const BREACH_INCIDENT_RE = /\b(unauthorized access|data breach|security incident|cyberattack|ransomware|compromised)\b/i;
  const BREACH_EXPOSED_RE = /\b(may have been exposed|were exposed|was exposed|potentially exposed|impacted records|data was taken|confirmed.*exposed)\b/i;
  const NOTICE_COLLECT_RE = /\b(collects? your|collection, use|personal information|privacy notice|privacy policy|terms and conditions|cardholder acknowledges|creating an account or completing a purchase)\b/i;
  const NOTICE_SHARE_RE = /\b(share information with|third-party|service providers|disclos(?:e|ure) to|marketing partners|payment processors|delivery partners)\b/i;
  const NOTICE_SAFEGUARD_RE = /\b(appropriate safeguards|commercially reasonable safeguards|reasonable safeguards|protect your information|security measures)\b/i;
  const MUNICIPAL_RE = /\b(library|city|town|municipality|region|school board|transit|police)\b/i;
  const ZERO_WIDTH_RE = /[\u200B\u200C\u200D\u2060\uFEFF]/;
  const PUNYCODE_OR_AT_URL_RE = /(\bxn--[a-z0-9-]+\.[a-z]{2,}\b|https?:\/\/[^/\s]+@[^/\s]+)/i;
  const SYMBOL_OBFUSCATION_RE = /(\S+-@\S*|\S*\[@\]\S*|\S*\(@\)\S*)/;
  const SPOOF_TARGETS = [
    "amazon", "microsoft", "paypal", "apple", "google", "netflix",
    "servicecanada", "canadapost", "interac", "purolator", "fedex", "usps",
    "scotiabank", "rogers", "telus", "cra", "verify", "account", "login", "support"
  ];

  function detectSpoofingSignals(text) {
    const strong = [];
    const weak = [];

    if (ZERO_WIDTH_RE.test(text)) {
      const idx = text.search(ZERO_WIDTH_RE);
      const snippet = text.slice(Math.max(0, idx - 18), Math.min(text.length, idx + 24)).trim();
      if (snippet) strong.push(["Hidden invisible characters spotted", snippet]);
    }

    const punyOrAt = findQuote(text, PUNYCODE_OR_AT_URL_RE);
    if (punyOrAt) strong.push(["Deceptive web address trick (punycode or @ redirect)", punyOrAt]);

    const tokens = text.split(/\s+/).filter(Boolean);
    for (const rawToken of tokens) {
      const token = rawToken.replace(/^[("'[\u201C\u2018]+|[)"'.,;:!?\u201D\u2019]+$/g, "");
      if (!token) continue;

      // Mixed Latin + Cyrillic/Greek homoglyph inside the same word or domain
      if (/[A-Za-z]/.test(token) && /[\u0400-\u04FF\u0370-\u03FF]/.test(token)) {
        strong.push(["Mixed-alphabet lookalike characters (homoglyph)", token]);
        continue;
      }

      // Check domain labels and word tokens for rn->m, vv->w, 0->o, 1->l, 5->s, 3->e spoofing
      const cleanLower = token.toLowerCase().replace(/^https?:\/\//, "").split(/[/?#]/)[0];
      const parts = cleanLower.split(/[.\-[\]()_]+/).filter(p => p.length >= 4);
      for (const part of parts) {
        if (!/(rn|vv|[0135@])/.test(part)) continue;
        const normalized = part
          .replace(/rn/g, "m")
          .replace(/vv/g, "w")
          .replace(/0/g, "o")
          .replace(/1/g, "l")
          .replace(/5/g, "s")
          .replace(/3/g, "e")
          .replace(/@/g, "a");
        if (normalized !== part && SPOOF_TARGETS.includes(normalized)) {
          strong.push([`Lookalike character swap (impersonating "${normalized}")`, token]);
          break;
        }
      }
    }

    const symQuote = findQuote(text, SYMBOL_OBFUSCATION_RE);
    if (symQuote) weak.push(["Unusual symbol insertion spotted", symQuote]);

    return { strong, weak };
  }

  function cleanInput(rawText) {
    let text = String(rawText || "").replace(/^\uFEFF/, "").trim();
    if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("\u201C") && text.endsWith("\u201D"))) {
      text = text.slice(1, -1).trim();
    }
    return text;
  }

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function quoteExists(input, quote) {
    const q = norm(quote);
    if (!q) return false;
    return norm(input).includes(q);
  }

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
    if (sentence.length > 0 && sentence.length <= 165 && quoteExists(text, sentence)) return sentence;
    const snippet = match[0].trim();
    return snippet && quoteExists(text, snippet) ? snippet : null;
  }

  function addUnique(list, label, quote, text) {
    if (!quote || !quoteExists(text, quote)) return;
    if (list.some(item => item[0] === label && norm(item[1]) === norm(quote))) return;
    list.push([label, quote]);
  }

  function extractOrganization(text) {
    const prefix = text.match(/^(?:fictional (?:message|notice|reminder|example):\s*)?([A-Z][A-Za-z0-9&' -]{1,36}):/);
    if (prefix) {
      const candidate = prefix[1].trim();
      if (!/^(fictional\b|note|reminder|subject|warning|alert|update|notice|message|example)/i.test(candidate)) {
        return candidate;
      }
    }
    const named = text.match(/\b(Larkfield Market|Lakeside Public Library|Service Canada|Canada Post|USPS|Purolator|FedEx|UPS|DHL|CRA)\b/i);
    if (named) return named[1];
    const consentTo = text.match(/consent to ([A-Z][A-Za-z0-9&' -]{2,36})'s/i);
    if (consentTo) return consentTo[1].trim();
    const fromOrg = text.match(/\bfrom ([A-Z][A-Za-z0-9&' -]{2,32}?)(?:[.,;:]|\s+is\b|\s+that\b)/);
    if (fromOrg) return fromOrg[1].trim();
    return null;
  }

  function buildActions(category, dataTypes, text, organization, missingItems) {
    const doNow = [];
    const keepEyeOn = [];
    const hasHigh = dataTypes.some(t => ["sin", "gov_id", "bank_info", "card_number", "password", "health_card"].includes(t));
    const hasCardOrBank = dataTypes.includes("card_number") || dataTypes.includes("bank_info");
    const hasSin = dataTypes.includes("sin");
    const hasPassword = dataTypes.includes("password");
    const hasMarketing = /\bmarketing partners|advertising partners|cookies\b/i.test(text);
    const hasVagueSafeguards = /\b(appropriate|commercially reasonable) safeguards\b/i.test(text);
    const isMunicipal = Boolean(organization && MUNICIPAL_RE.test(organization));

    if (category === "suspicious_message") {
      doNow.push("Don't click links or reply. Contact the organization using a website or phone number you already know.");
      if (hasCardOrBank) doNow.push("If you already shared card or bank details, call the number on the back of your card to block and replace it.");
      if (hasPassword) doNow.push("Change that password and any account where you reused it, and turn on two-step verification.");
      if (hasSin) doNow.push("If you think someone is using your SIN, contact Service Canada: 1-866-274-6627.");

      keepEyeOn.push("Report suspicious messages to the Canadian Anti-Fraud Centre (1-888-495-8501 or online), even if you didn't click.");
      if (hasCardOrBank) {
        keepEyeOn.push(organization
          ? `Watch the card or account you used with ${organization} for unexpected charges over the next few months.`
          : "Watch your bank and card statements for unexpected charges over the next few months.");
      }
      if (hasSin) keepEyeOn.push("Check your Equifax and TransUnion credit reports for accounts you didn't open.");
      keepEyeOn.push("Watch for follow-up texts or calls that reference the same message.");
    } else if (category === "breach_notice") {
      if (hasSin || dataTypes.includes("gov_id") || hasCardOrBank) {
        doNow.push("Ask both Equifax and TransUnion to place a fraud alert on your credit file (Ontario residents can also ask about a credit freeze).");
      }
      if (hasSin) doNow.push("If you think someone is using your SIN, contact Service Canada: 1-866-274-6627.");
      if (hasPassword) doNow.push("Change that password and any other account where you reused it.");
      if (!doNow.length) doNow.push("Confirm the notice directly on the organization's official website before sharing any additional details.");

      keepEyeOn.push(organization
        ? `Expect follow-up scam messages that mention the ${organization} incident. Real organizations won't ask for your password or SIN by text.`
        : "Expect follow-up scam messages that mention the breach. Real organizations won't ask for your password or SIN by text.");
      if (hasCardOrBank) {
        keepEyeOn.push(organization
          ? `Watch the card you used with ${organization} for charges you don't recognise over the next few months.`
          : "Watch your bank and card statements for charges you don't recognise.");
      }
      if (hasSin || dataTypes.includes("gov_id")) keepEyeOn.push("Check your Equifax and TransUnion credit reports for unfamiliar accounts.");
      if (hasHigh) keepEyeOn.push("You can report fraud concerns to the Canadian Anti-Fraud Centre: 1-888-495-8501.");
      if (isMunicipal) {
        keepEyeOn.push("For municipal bodies in Ontario, you can look into an access request under MFIPPA or contact the IPC Ontario.");
      } else {
        keepEyeOn.push("For businesses in Canada, you can ask what personal information they hold about you under PIPEDA or contact the Office of the Privacy Commissioner of Canada (OPC).");
      }
    } else if (category === "privacy_notice") {
      if (hasCardOrBank || hasMarketing) {
        doNow.push('Before you agree, untick "save my card" and marketing options if you do not want them. You can usually remove a saved card later in account settings.');
      } else {
        doNow.push("Check which fields are optional before submitting and keep a copy of the notice date.");
      }

      if (hasCardOrBank) {
        keepEyeOn.push(organization
          ? `Watch the card you used with ${organization} for charges you don't recognise over the next few months.`
          : "Watch the card you saved for unexpected charges over the next few months.");
      }
      if (hasMarketing) {
        keepEyeOn.push("Expect more marketing emails or texts. Unsubscribe from ones you didn't ask for; a real store won't ask for your password in a message.");
      }
      if (isMunicipal) {
        keepEyeOn.push("For municipal bodies in Ontario, you can request access to personal information they hold under MFIPPA.");
        if (missingItems.length || hasVagueSafeguards) keepEyeOn.push("If details are missing or unclear, you can raise questions with the organization's privacy office or IPC Ontario.");
      } else {
        keepEyeOn.push("For businesses in Canada, you can ask for a copy of the personal information they hold about you (PIPEDA) — they generally must reply within 30 days.");
        if (missingItems.length || hasVagueSafeguards) keepEyeOn.push("Raise privacy questions with the business's privacy officer first; if unresolved, you can look into filing with the OPC.");
      }
    } else {
      doNow.push("No urgent action was flagged by these demo rules. Read who sent the message before replying.");
      keepEyeOn.push("Stay alert for unexpected follow-up links or requests for personal details.");
    }

    return { do_now: doNow, keep_an_eye_on: keepEyeOn };
  }

  function orchestrateRuleBased(rawText) {
    const text = cleanInput(rawText);
    if (!text) return { error: "Please provide fictional text to check." };
    if (text.length > MAX_LENGTH) return { error: "Text is too long (limit is 12,000 characters)." };

    const organization = extractOrganization(text);
    const findings = [];
    const dataTypes = [];
    const sensitiveSpecs = [
      ["sin", "Social Insurance Number mentioned", /\b(social insurance numbers?|sins?)\b/i],
      ["password", "Password or passcode mentioned", /\b(passwords?|passcodes?|pin codes?|one-time codes?)\b/i],
      ["card_number", "Payment card details mentioned", /\b(payment card(?: details)?|credit cards?|debit cards?|card numbers?|saved cards?|cvv)\b/i],
      ["bank_info", "Banking details mentioned", /\b(bank accounts?|routing numbers?|transit numbers?)\b/i],
      ["gov_id", "Government ID mentioned", /\b(passports?|driver'?s licen[cs]es?|government ids?)\b/i],
      ["health_card", "Health card mentioned", /\b(health cards?)\b/i],
      ["address", "Address mentioned", /\b(home address(?:es)?|residential address(?:es)?|shipping address(?:es)?|address(?:es)?)\b/i],
      ["dob", "Date of birth mentioned", /\b(dates? of birth|dob)\b/i],
      ["phone", "Phone number mentioned", /\b(telephone numbers?|phone numbers?)\b/i],
      ["email", "Email address mentioned", /\b(email address(?:es)?|electronic mail|emails?)\b/i]
    ];

    const matchedSensitive = [];
    for (const [dtype, label, regex] of sensitiveSpecs) {
      const q = findQuote(text, regex);
      if (q) {
        dataTypes.push(dtype);
        matchedSensitive.push([label, q]);
      }
    }

    const linkQuote = findQuote(text, LINK_RE);
    const lookalikeQuote = findQuote(text, LOOKALIKE_RE);
    const deliveryQuote = findQuote(text, DELIVERY_RE);
    const urgencyQuote = findQuote(text, URGENCY_RE);
    const threatQuote = findQuote(text, THREAT_RE);
    const payClickQuote = findQuote(text, PAY_OR_CLICK_RE);

    const breachIncidentQuote = findQuote(text, BREACH_INCIDENT_RE);
    const breachExposedQuote = findQuote(text, BREACH_EXPOSED_RE);

    const noticeCollectQuote = findQuote(text, NOTICE_COLLECT_RE);
    const noticeShareQuote = findQuote(text, NOTICE_SHARE_RE);
    const noticeSafeguardQuote = findQuote(text, NOTICE_SAFEGUARD_RE);
    const spoofing = detectSpoofingSignals(text);

    const scamSignals = [];
    for (const item of spoofing.strong) scamSignals.push(item);
    for (const item of spoofing.weak) scamSignals.push(item);
    if (lookalikeQuote) scamSignals.push(["Lookalike domain spotted", lookalikeQuote]);
    if (linkQuote) scamSignals.push(["Link or web address", linkQuote]);
    if (deliveryQuote) scamSignals.push(["Delivery pretext", deliveryQuote]);
    if (urgencyQuote) scamSignals.push(["Urgent pressure", urgencyQuote]);
    if (threatQuote) scamSignals.push(["Threat or penalty language", threatQuote]);
    if (payClickQuote) scamSignals.push(["Action or payment request", payClickQuote]);

    const highData = dataTypes.some(t => ["sin", "gov_id", "bank_info", "card_number", "password", "health_card"].includes(t));
    const hasLinkOnly = /^https?:\/\/\S+$/i.test(text);

    // Decision rule (v2.1 C2)
    let category = "no_issue";
    let type = "NO ISSUE SPOTTED";
    let riskLevel = "green";
    let resultTitle = "No common privacy warning signs spotted";
    let summary = "This text does not match common patterns for a suspicious request, privacy notice, or breach notice.";
    let askingText = "No specific request for personal data, payment, or consent was spotted.";
    let askingQuote = null;
    let noticing = "No common warning signs were found by this demo check. Always verify who sent a message before replying.";
    const missingItems = [];

    if (breachIncidentQuote || breachExposedQuote) {
      category = "breach_notice";
      type = "BREACH NOTICE";
      riskLevel = highData ? "red" : "yellow";
      resultTitle = highData ? "Sensitive data may be exposed" : "Security incident notice";
      summary = "This text describes a security incident or possible exposure of personal information.";
      if (breachIncidentQuote) addUnique(findings, "Incident described", breachIncidentQuote, text);
      if (breachExposedQuote) addUnique(findings, "Information potentially exposed", breachExposedQuote, text);
      for (const [l, q] of matchedSensitive.slice(0, 3)) addUnique(findings, l, q, text);
      askingText = breachExposedQuote
        ? "Reports unauthorized access and potential exposure of personal records."
        : "Reports a security incident affecting internal systems.";
      askingQuote = breachExposedQuote || breachIncidentQuote;
      if (!/\b(discovered|detected|learned on|identified on|on [A-Z][a-z]+ \d{1,2})\b/i.test(text)) missingItems.push("when the incident was discovered");
      if (!/\bconfirmed\b/i.test(text) && /\bmay have\b/i.test(text)) missingItems.push("whether exposure is confirmed (it says 'may have')");
      noticing = missingItems.length
        ? `Not clearly stated: ${missingItems.join(" or ")}.`
        : "Check which records are affected and verify directly through official channels.";
    } else if (
      spoofing.strong.length > 0 ||
      lookalikeQuote ||
      (linkQuote && (deliveryQuote || urgencyQuote || threatQuote || payClickQuote || matchedSensitive.length > 0)) ||
      scamSignals.length >= 2 ||
      (scamSignals.length >= 1 && matchedSensitive.length > 0) ||
      spoofing.weak.length > 0 ||
      hasLinkOnly
    ) {
      category = "suspicious_message";
      type = "SUSPICIOUS MESSAGE";
      const strongScam = Boolean(
        spoofing.strong.length > 0 ||
        lookalikeQuote ||
        (linkQuote && (deliveryQuote || urgencyQuote || threatQuote || payClickQuote || matchedSensitive.length > 0)) ||
        highData
      );
      riskLevel = strongScam ? "red" : "yellow";
      resultTitle = spoofing.strong.length > 0
        ? "Lookalike character trick detected"
        : deliveryQuote
          ? "Suspicious delivery message"
          : spoofing.weak.length > 0 && scamSignals.length === spoofing.weak.length
            ? "Unusual symbol insertion spotted"
            : hasLinkOnly
              ? "Unverified link found"
              : "Signs of pressure or a sensitive request";
      summary = spoofing.strong.length > 0
        ? "This text uses lookalike characters, mixed alphabets, or link obfuscation commonly used to mimic trusted names."
        : deliveryQuote
          ? "This message uses a delivery problem and urgency to steer the reader toward an unverified link."
          : spoofing.weak.length > 0 && scamSignals.length === spoofing.weak.length
            ? "Unusual symbols (such as '-@' or '[@]') appear inside the text. Check carefully whether the text was altered or obfuscated."
            : "This text shows signs often seen in suspicious messages, such as urgency, a link, or a request for sensitive details.";
      for (const [l, q] of scamSignals) addUnique(findings, l, q, text);
      for (const [l, q] of matchedSensitive.slice(0, 3)) addUnique(findings, l, q, text);
      askingText = spoofing.strong.length > 0
        ? "Uses disguised characters to look legitimate — verify the exact spelling and domain before trusting it."
        : deliveryQuote && linkQuote
          ? "Asks you to open a link to reschedule a delivery under time pressure."
          : highData
            ? "Asks you to reply or act urgently involving sensitive personal details."
            : "Contains unusual formatting or an unverified link worth checking carefully.";
      askingQuote = spoofing.strong[0]?.[1] || lookalikeQuote || linkQuote || payClickQuote || urgencyQuote || spoofing.weak[0]?.[1] || matchedSensitive[0]?.[1] || null;
      noticing = "Inspect every character carefully — attackers swap letters like 'rn' for 'm', '0' for 'o', or mix alphabets to impersonate real organizations.";
    } else if ((noticeCollectQuote && (noticeShareQuote || noticeSafeguardQuote || matchedSensitive.length > 0)) || (noticeShareQuote && matchedSensitive.length > 0)) {
      category = "privacy_notice";
      type = "PRIVACY NOTICE";
      if (!/\b(retain|retention|kept for|keep your|delete|destroy|years|months)\b/i.test(text)) missingItems.push("how long data is kept");
      const hasVague = /\b(appropriate|commercially reasonable) safeguards\b/i.test(text);
      const hasMarketing = /\bmarketing partners|advertising partners|cookies\b/i.test(text);
      riskLevel = (missingItems.length || hasVague || highData || hasMarketing) ? "yellow" : "green";
      resultTitle = "How information is collected and shared";
      summary = "This text describes personal information collected and shared under a privacy notice or sign-up agreement.";
      if (noticeCollectQuote) addUnique(findings, "Information collected", noticeCollectQuote, text);
      if (noticeShareQuote) addUnique(findings, "Information shared with", noticeShareQuote, text);
      if (noticeSafeguardQuote) addUnique(findings, "Protection wording", noticeSafeguardQuote, text);
      for (const [l, q] of matchedSensitive.slice(0, 3)) addUnique(findings, l, q, text);
      askingText = hasCardOrBank(dataTypes) || hasMarketing
        ? "Asks you to agree to data collection, optional saved payment details, and sharing with partners."
        : "Asks you to consent to the collection and sharing of personal information.";
      askingQuote = noticeCollectQuote || noticeShareQuote || matchedSensitive[0]?.[1] || null;
      const notes = [...missingItems];
      if (hasVague) notes.push("what the safeguard wording specifically covers");
      noticing = notes.length
        ? `Not clearly stated: ${notes.join(" or ")}.`
        : "Check who receives your data and how you can opt out.";
    } else {
      const preview = text.length <= 140 ? text : text.slice(0, 140).trim();
      addUnique(findings, "Text reviewed", preview, text);
      for (const [l, q] of matchedSensitive.slice(0, 2)) addUnique(findings, l, q, text);
      askingQuote = preview;
    }

    const actions = buildActions(category, dataTypes, text, organization, missingItems);
    const typeHuman = category === "suspicious_message"
      ? "message"
      : category === "privacy_notice"
        ? "privacy notice"
        : category === "breach_notice"
          ? "breach notice"
          : "text";

    return {
      category,
      type,
      risk_level: riskLevel,
      organization,
      uploaded: organization
        ? `A ${typeHuman} that says it's from ${organization}`
        : `A ${typeHuman} (organization not named)`,
      asking: { text: askingText, source_quote: askingQuote },
      resultTitle,
      summary,
      findings,
      noticing,
      do_now: actions.do_now,
      keep_an_eye_on: actions.keep_an_eye_on,
      disclaimer: riskLevel === "green" ? GREEN_DISCLAIMER : null,
      mode: "rule_based"
    };
  }


  // Result screen spec (Dec 12, 2026): label, headline, actions and disclaimer
  // come from these fixed lists only, never from AI text.
  const SCREEN_LEVELS = {
    red: {
      icon: "!",
      label: "HIGH RISK",
      headline: "Don’t reply. Act now.",
      disclaimer: "AI can be wrong. Not legal advice."
    },
    yellow: {
      icon: "?",
      label: "CAUTION",
      headline: "It asks for more than it needs.",
      disclaimer: "AI can be wrong. Not legal advice."
    },
    green: {
      icon: "i",
      label: "NO WARNING SIGNS FOUND",
      headline: "Not a guarantee it’s safe.",
      disclaimer: "Based only on your upload and what AI knows now. Not legal advice."
    }
  };

  const SCREEN_ACTIONS = {
    suspicious_message: {
      red: { now: "Don’t reply or click the link. If you shared card or bank details, call your bank or card company. Report it.", later: "Card charges, your bank statements and your credit report." },
      yellow: { now: "Don’t reply yet. Contact the sender using a phone number or website you already trust.", later: "Follow-up texts or calls about the same message." }
    },
    breach_notice: {
      red: { now: "Don’t reply to messages about this breach. Call your bank or card company. Report it.", later: "Card charges, your bank statements and your credit report." },
      yellow: { now: "Confirm the notice on the organization’s official website before you share anything.", later: "Scam messages that mention this incident." }
    },
    privacy_notice: {
      yellow: { now: "Don’t agree yet. Ask why they need it, and untick optional sharing.", later: "Marketing messages and changes to the terms." },
      green: { now: "Nothing urgent.", later: "Requests for money or codes." }
    },
    no_issue: {
      green: { now: "Nothing urgent.", later: "Requests for money or codes." }
    }
  };

  const ASK_LABELS = {
    sin: "your SIN",
    card_number: "card details",
    bank_info: "bank details",
    password: "a password or code",
    gov_id: "government ID",
    health_card: "your health card",
    dob: "your birth date",
    address: "your address or location",
    phone: "your phone number",
    email: "your email"
  };

  const SIGNAL_LABELS = [
    [/lookalike/i, "a lookalike web address"],
    [/link or web address/i, "a link to click"],
    [/urgent|threat|pressure/i, "pressure to act fast"],
    [/delivery/i, "a fake delivery problem"],
    [/action or payment/i, "a request to pay or act"],
    [/shar|marketing partners/i, "sharing with other companies"],
    [/vague|protection wording/i, "vague protection wording"],
    [/saved payment/i, "saving your card"],
    [/incident|exposed/i, "personal data may be exposed"]
  ];

  const REPORT_SCAMS = "Report scams: Canadian Anti-Fraud Centre, 1-888-495-8501.";
  const REPORT_SIN = "SIN shared: Service Canada, 1-866-274-6627.";

  const NEXT_STEPS = {
    suspicious_message: {
      prompt: "What will you do next?",
      safe: {
        label: "I will not reply or click",
        followup: "Good. If you still need to check, use a website or phone number you already trust."
      },
      already: {
        label: "I already shared details",
        followup: "Stop contact. If you typed a password, SIN, or card number, use official contact details you already know and report it."
      }
    },
    privacy_notice: {
      prompt: "What will you do next?",
      safe: {
        label: "I will review before I agree",
        followup: "Look for a saved card, marketing sharing, and how long the store keeps your data before you continue."
      },
      already: {
        label: "I already signed up",
        followup: "Check account settings for a saved card and marketing options. You can ask the business what it holds about you."
      }
    },
    breach_notice: {
      prompt: "What will you do next?",
      safe: {
        label: "I will not reply to messages about this",
        followup: "Watch for follow-up scams. If sensitive IDs may be involved, ask Equifax and TransUnion about a fraud alert."
      },
      already: {
        label: "I already replied or clicked",
        followup: "Stop contact. Change any password you shared, use official contact details you already know, and report it."
      }
    },
    no_issue: {
      prompt: "What will you do next?",
      safe: {
        label: "I will still check another way",
        followup: "If anything feels off, contact the organization using a website or phone number you already trust."
      },
      already: {
        label: "I already shared details",
        followup: "Even if this check found no warning signs, stop contact if you shared a password, SIN, or card number, and use official contact details you already know."
      }
    }
  };

  function screenFor(card, sourceText) {
    const level = ["red", "yellow", "green"].includes(card?.risk_level) ? card.risk_level : "yellow";
    const meta = SCREEN_LEVELS[level];
    const category = SCREEN_ACTIONS[card?.category] ? card.category : "no_issue";
    const byCategory = SCREEN_ACTIONS[category];
    const actions = byCategory[level] || byCategory.yellow || byCategory.red || SCREEN_ACTIONS.suspicious_message.yellow;

    const text = String(sourceText || "");
    const asks = [];
    const add = (list, v) => { if (v && !list.includes(v)) list.push(v); };
    const checks = [
      ["sin", /\b(social insurance numbers?|sins?)\b/i],
      ["card_number", /\b(payment card|credit cards?|debit cards?|card numbers?|cvv)\b/i],
      ["bank_info", /\b(bank accounts?|routing numbers?|transit numbers?)\b/i],
      ["password", /\b(passwords?|passcodes?|pin codes?|one-time codes?)\b/i],
      ["gov_id", /\b(passports?|driver'?s licen[cs]es?|government ids?)\b/i],
      ["health_card", /\bhealth cards?\b/i],
      ["dob", /\b(dates? of birth|dob|birth ?dates?)\b/i],
      ["address", /\b(home address(?:es)?|address(?:es)?|location)\b/i]
    ];
    for (const [key, re] of checks) if (re.test(text)) add(asks, ASK_LABELS[key]);

    const signs = [];
    for (const [label] of (card?.findings || [])) {
      for (const [re, plain] of SIGNAL_LABELS) {
        if (re.test(label)) { add(signs, plain); break; }
      }
    }

    const isBreach = card?.category === "breach_notice";
    let suspicious;
    if (level === "green") {
      suspicious = "Nothing we could detect. No requests for personal details or links.";
    } else {
      const parts = [];
      if (asks.length) parts.push(`${isBreach ? "May be exposed" : "Asks for"}: ${joinList(asks.slice(0, 4))}.`);
      const flags = signs.filter(x => !(isBreach && x === "personal data may be exposed"));
      if (flags.length) parts.push(`Red flags: ${joinList(flags.slice(0, 3))}.`);
      suspicious = parts.length ? parts.join(" ") : (card?.asking?.text || "Parts of it are unclear.");
    }

    let doNow = actions.now;
    const moneyData = asks.includes(ASK_LABELS.card_number) || asks.includes(ASK_LABELS.bank_info);
    if (isBreach && level === "red" && !moneyData) {
      doNow = "Don\u2019t reply to messages about this breach. Ask Equifax and TransUnion for a fraud alert. Report it.";
    }

    const report = [];
    if (level === "red") report.push(REPORT_SCAMS);
    if (level !== "green" && asks.includes(ASK_LABELS.sin)) report.push(REPORT_SIN);

    return {
      level,
      icon: meta.icon,
      label: meta.label,
      headline: meta.headline,
      what_is_it: card?.uploaded || "Your upload",
      quote: card?.asking?.source_quote || null,
      suspicious,
      do_now: doNow,
      keep_an_eye_on: isBreach && level === "red" && !moneyData ? "Your credit report and scam messages that mention this breach." : actions.later,
      report,
      disclaimer: meta.disclaimer,
      next_step: NEXT_STEPS[category] || NEXT_STEPS.no_issue
    };
  }

  function joinList(items) {
    if (items.length <= 1) return items.join("");
    return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
  }

  function hasCardOrBank(dataTypes) {
    return dataTypes.includes("card_number") || dataTypes.includes("bank_info");
  }

  // Stage 2: Independent Reviewer Agent (audits quotes, guardrails, computes confidence & approval)
  function reviewDraft(draft, inputText) {
    const text = cleanInput(inputText);
    if (!draft || draft.error) return draft;

    const rawFindings = Array.isArray(draft.findings) ? draft.findings : [];
    const verifiedFindings = [];
    let droppedQuotes = 0;

    for (const item of rawFindings) {
      if (
        Array.isArray(item) &&
        item.length === 2 &&
        typeof item[0] === "string" && item[0].trim() &&
        typeof item[1] === "string" && item[1].trim() &&
        quoteExists(text, item[1])
      ) {
        verifiedFindings.push([item[0].trim(), item[1].trim()]);
      } else {
        droppedQuotes += 1;
      }
    }

    let askingQuote = draft.asking?.source_quote || null;
    if (askingQuote && !quoteExists(text, askingQuote)) {
      askingQuote = null;
      droppedQuotes += 1;
    }

    // Policy check: never claim "guaranteed safe" or legal advice
    const combinedText = `${draft.resultTitle || ""} ${draft.summary || ""} ${draft.noticing || ""}`;
    const forbiddenClaim = /\b(100% safe|guaranteed safe|this is legal advice|legally binding verdict)\b/i.test(combinedText);

    let riskLevel = ["red", "yellow", "green"].includes(draft.risk_level) ? draft.risk_level : "yellow";
    let disclaimer = riskLevel === "green" ? (draft.disclaimer || GREEN_DISCLAIMER) : null;

    // Transparent, deterministic confidence calculation
    const totalQuotes = verifiedFindings.length + droppedQuotes;
    const quoteRatio = totalQuotes > 0 ? verifiedFindings.length / totalQuotes : 0.6;
    let score = draft.mode === "live_ai" ? 84 : 78;
    if (verifiedFindings.length >= 2) score += 8;
    if (verifiedFindings.length >= 3) score += 4;
    score -= droppedQuotes * 14;
    if (draft.category === "no_issue") score = Math.min(score, 76);
    if (forbiddenClaim) score -= 30;
    score = Math.max(40, Math.min(96, Math.round(score * (0.75 + 0.25 * quoteRatio))));

    const confidenceLabel = score >= 85 ? "High" : score >= 70 ? "Medium" : "Low";
    let approval = "Approved";
    if (forbiddenClaim || verifiedFindings.length === 0) approval = "Needs human review";
    else if (droppedQuotes > 0) approval = "Approved with edits";

    // Spec build rule: if the check fails, never show green.
    if (riskLevel === "green" && approval !== "Approved") {
      riskLevel = "yellow";
      disclaimer = null;
    }

    return {
      ...draft,
      risk_level: riskLevel,
      asking: { text: draft.asking?.text || draft.summary, source_quote: askingQuote },
      findings: verifiedFindings,
      disclaimer,
      unverified_count: droppedQuotes,
      review: {
        orchestrator: draft.mode === "live_ai" ? "Live AI Orchestrator" : "Rule-Based Orchestrator",
        reviewer: "Policy & Quote Reviewer",
        status: approval,
        confidence_score: score,
        confidence_label: confidenceLabel,
        quotes_verified: verifiedFindings.length,
        quotes_dropped: droppedQuotes,
        checks: [
          `Quotes verified: ${verifiedFindings.length}/${totalQuotes || verifiedFindings.length}`,
          forbiddenClaim ? "Flagged wording needs manual review" : "No legal-advice or 'safe' verdict wording",
          riskLevel === "green" ? "Green disclaimer attached" : "Fixed-table recommendations attached"
        ]
      }
    };
  }

  function analyzeText(rawText) {
    const draft = orchestrateRuleBased(rawText);
    if (draft.error) return draft;
    return reviewDraft(draft, rawText);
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

    // Combine AI extraction with deterministic code rules for risk_level and fixed actions
    const fallback = orchestrateRuleBased(inputText);
    const merged = {
      ...fallback,
      category: ai.category,
      type: allowed[ai.category],
      organization: typeof ai.organization === "string" && ai.organization.trim() ? ai.organization.trim() : fallback.organization,
      resultTitle: ai.resultTitle.trim(),
      summary: ai.summary.trim(),
      noticing: ai.noticing.trim(),
      asking: {
        text: typeof ai.asking?.text === "string" && ai.asking.text.trim() ? ai.asking.text.trim() : fallback.asking.text,
        source_quote: typeof ai.asking?.source_quote === "string" ? ai.asking.source_quote.trim() : fallback.asking.source_quote
      },
      findings: Array.isArray(ai.findings) && ai.findings.length ? ai.findings : fallback.findings,
      mode: "live_ai"
    };
    return reviewDraft(merged, inputText);
  }

  return {
    MAX_LENGTH,
    GREEN_DISCLAIMER,
    cleanInput,
    orchestrateRuleBased,
    reviewDraft,
    analyzeText,
    screenFor,
    validateAiOutput
  };
}));
