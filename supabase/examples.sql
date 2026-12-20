-- Fictional, public demo examples only. This creates a read-only public API.
-- Review the SQL and your project's policies before running it in Supabase.
-- After a restore, re-run this file if the example rows are missing or outdated.
-- No extra table or column is required. The app falls back to local examples if this table is unavailable.
create table if not exists public.privacylens_examples (
  id text primary key check (id in ('scam', 'notice', 'breach')),
  content jsonb not null
);

alter table public.privacylens_examples enable row level security;
revoke all on public.privacylens_examples from anon, authenticated;
grant select on public.privacylens_examples to anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'privacylens_examples' and policyname = 'Anyone can read fictional examples') then
    create policy "Anyone can read fictional examples" on public.privacylens_examples for select to anon, authenticated using (true);
  end if;
end $$;

insert into public.privacylens_examples (id, content) values
('scam', $json${
  "index": "01 / 03",
  "category": "suspicious_message",
  "risk_level": "red",
  "organization": "Service Canada",
  "title": "Suspicious text message",
  "type": "SUSPICIOUS MESSAGE",
  "text": "Service Canada: Your Social Insurance Number (SIN) has been suspended due to unusual activity. Call immediately within 24 hours or a warrant will be issued. Verify now at servicecanada-verify-sin[.]com.",
  "uploaded": "A text message that says it's from Service Canada (example)",
  "asking": {
    "text": "Pressures you to call within 24 hours or click a lookalike link involving your SIN.",
    "source_quote": "Verify now at servicecanada-verify-sin[.]com"
  },
  "resultTitle": "Urgent request targeting your SIN",
  "summary": "This message threatens a warrant and pushes you toward a lookalike web address.",
  "findings": [
    ["Lookalike domain spotted", "Verify now at servicecanada-verify-sin[.]com"],
    ["Social Insurance Number mentioned", "Your Social Insurance Number (SIN) has been suspended due to unusual activity"],
    ["Urgent threat", "Call immediately within 24 hours or a warrant will be issued"]
  ],
  "noticing": "No official contact channel is verified. Real government agencies do not suspend a SIN by text.",
  "do_now": [
    "Don't click links or reply. Contact the organization using a website or phone number you already know.",
    "If you think someone is using your SIN, call Service Canada: 1-866-274-6627."
  ],
  "keep_an_eye_on": [
    "Report it to the Canadian Anti-Fraud Centre: 1-888-495-8501 or online. You can report even if you weren't a victim.",
    "Check your Equifax and TransUnion credit reports for accounts you didn't open."
  ]
}$json$::jsonb),
('notice', $json${
  "index": "02 / 03",
  "category": "privacy_notice",
  "risk_level": "yellow",
  "organization": "Larkfield Market",
  "title": "Online store sign-up",
  "type": "PRIVACY NOTICE",
  "text": "By creating an account or completing a purchase, you acknowledge and consent to Larkfield Market's collection, use and disclosure of Personal Information, including but not limited to your name, shipping address, email address, telephone number, payment card details (which may be stored to facilitate faster checkout), purchase history and browsing activity collected through cookies and similar technologies, for purposes including order fulfilment, customer service, personalisation and marketing, which may include disclosure to payment processors, delivery partners and selected marketing partners, subject to commercially reasonable safeguards.",
  "uploaded": "A privacy notice from Larkfield Market (example)",
  "asking": {
    "text": "Asks you to agree that the store keeps your saved card, contact details, and purchase history and shares data with selected marketing partners.",
    "source_quote": "payment card details (which may be stored to facilitate faster checkout)"
  },
  "resultTitle": "Saved card & marketing sharing in fine print",
  "summary": "Larkfield Market collects contact, payment, and browsing details and shares data with payment, delivery, and marketing partners.",
  "findings": [
    ["Saved payment card", "payment card details (which may be stored to facilitate faster checkout)"],
    ["Shared with marketing partners", "disclosure to payment processors, delivery partners and selected marketing partners"],
    ["Vague protection wording", "subject to commercially reasonable safeguards"]
  ],
  "noticing": "Not stated: how long your data is kept, or what 'commercially reasonable safeguards' specifically means.",
  "do_now": [
    "Before you agree, untick \"save my card\" and marketing options if you don't want them. You can usually remove a saved card later in account settings."
  ],
  "keep_an_eye_on": [
    "Watch the card you used with Larkfield Market for charges you don't recognise over the next few months.",
    "Expect more marketing emails and texts. Unsubscribe from ones you didn't ask for; a real store won't ask for your password in a message.",
    "Under PIPEDA, you can ask the business for a copy of the personal information it holds about you (usually within 30 days) or raise unresolved concerns with the Privacy Commissioner of Canada (OPC)."
  ]
}$json$::jsonb),
('breach', $json${
  "index": "03 / 03",
  "category": "breach_notice",
  "risk_level": "red",
  "organization": "Lakeside Public Library",
  "title": "A data breach notice",
  "type": "BREACH NOTICE",
  "text": "Lakeside Public Library is writing about unauthorized access to an internal system. The social insurance numbers and home addresses of former staff may have been exposed. We are reviewing the incident and will share updates when available.",
  "uploaded": "A breach notice from Lakeside Public Library (example)",
  "asking": {
    "text": "Reports unauthorized access where former staff SINs and home addresses may have been exposed.",
    "source_quote": "social insurance numbers and home addresses of former staff may have been exposed"
  },
  "resultTitle": "High-risk staff records may be exposed",
  "summary": "This notice reports unauthorized system access that may have exposed Social Insurance Numbers and home addresses.",
  "findings": [
    ["Incident described", "unauthorized access to an internal system"],
    ["Information potentially exposed", "social insurance numbers and home addresses of former staff may have been exposed"]
  ],
  "noticing": "Not stated: when the incident was discovered. It says information 'may have been exposed', not whether exposure is confirmed.",
  "do_now": [
    "Ask both Equifax and TransUnion to put a fraud alert on your credit file (Ontario residents can also ask about a credit freeze).",
    "If you think someone is using your SIN, call Service Canada: 1-866-274-6627."
  ],
  "keep_an_eye_on": [
    "Expect scam messages that mention the Lakeside Public Library incident. The organization won't ask for your password or SIN by text.",
    "Check your Equifax and TransUnion credit reports for accounts you didn't open.",
    "For municipal bodies in Ontario, you can ask to see personal information held about you under MFIPPA or contact IPC Ontario."
  ]
}$json$::jsonb)
on conflict (id) do update set content = excluded.content;
