# Architecture decisions

- Source fetching is deterministic and separate from LLM interpretation so current-news claims are grounded in retrieved pages.
- Company pages use constrained same-host HTML link extraction as an initial fallback because source-specific feeds/endpoints were not yet verified. HN uses its documented public API.
- LLM use is optional for local setup; without a key the app still retrieves and reports source-linked results with conservative summaries.
- Slack work is acknowledged immediately and continued with Vercel `waitUntil` within the same function invocation; no separate worker is introduced.
- Supabase is optional locally; the service-role client is server-side only. Anonymous RLS access is disabled.
- Phoenix export is best-effort and must not block user responses.

- Local Slack development uses Bolt Socket Mode to avoid exposing a tunnel; Vercel production keeps the stateless HTTP Events API route.

- A mention from a human can include a Slack `bot_id` field, so event handlers filter only messages authored by GrowthY's own bot user ID. Top-level mentions are answered at channel level.
- OpenAI summarization errors fall back to retrieved source excerpts and metadata, preserving a grounded Slack response when the model quota is unavailable.
- Supabase persistence errors are logged but do not prevent a successfully researched response from being posted to Slack.
