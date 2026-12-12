# PrivacyLens: initial architecture

**Status:** Draft for team review; not yet signed off.

## Demo flow

```text
Choose a fictional sample -> Read prepared results -> Check exact quotes
```

Start with a local, accessible page and three fictional samples. Prepared results must match the samples and be labelled as a demo, not AI analysis. The demo needs no accounts, server, or network connection. It must not accept real personal information.

The build kit proposes Next.js, an API route, and an AI provider for a later version. Before using those, the team must agree on the approach, confirm the organizer-approved provider, and review privacy and safety. An AI output would need validation; a matching quote alone does not prove a claim is correct.

## Data handling

For the first demo, sample texts and prepared results are local project files. Do not add tracking, user submissions, or storage. Never put API keys in project files or chat.
