-- Fictional, public demo examples only. This creates a read-only public API.
-- Review the SQL and your project's policies before running it in Supabase.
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
  "index": "01 / 03", "title": "An urgent message", "type": "SUSPICIOUS MESSAGE",
  "text": "Fictional message: Your service account will be suspended today. To avoid interruption, reply immediately with your social insurance number. This message is an invented example.",
  "resultTitle": "A request under pressure", "summary": "This made-up message asks for sensitive information and creates a sense of urgency.",
  "findings": [["Personal information requested", "reply immediately with your social insurance number"], ["Urgent language", "Your service account will be suspended today"]],
  "noticing": "The message does not explain how the recipient can independently confirm who sent it. This demonstration does not determine whether a real message is safe."
}$json$::jsonb),
('notice', $json${
  "index": "02 / 03", "title": "Library card sign-up", "type": "PRIVACY NOTICE",
  "text": "Fictional notice: Lakeside Public Library collects your name, address and email when you sign up for a library card. We share information with service providers that help us operate our card system. We use appropriate safeguards to protect your information.",
  "resultTitle": "Information collected", "summary": "This fictional notice describes information collected for a library card and mentions service providers.",
  "findings": [["Information collected", "collects your name, address and email"], ["Information sharing", "share information with service providers"], ["Protection described", "appropriate safeguards"]],
  "noticing": "This short example does not state how long the information is kept or explain what the safeguards are."
}$json$::jsonb),
('breach', $json${
  "index": "03 / 03", "title": "A data breach notice", "type": "BREACH NOTICE",
  "text": "Fictional notice: Lakeside Public Library is writing about unauthorized access to an internal system. The social insurance numbers and home addresses of former staff may have been exposed. We are reviewing the incident and will share updates when available.",
  "resultTitle": "Information may be exposed", "summary": "This fictional notice says certain staff information may have been exposed following unauthorized access.",
  "findings": [["Incident described", "unauthorized access to an internal system"], ["Information potentially exposed", "social insurance numbers and home addresses of former staff may have been exposed"]],
  "noticing": "This short example does not state when the incident was discovered. It says information may have been exposed, not that exposure is confirmed."
}$json$::jsonb)
on conflict (id) do nothing;
