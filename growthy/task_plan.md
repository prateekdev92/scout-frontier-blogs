# GrowthY task plan

- [x] Phase 1: Next.js/TypeScript/pnpm foundation, env validation, health route, docs.
- [x] Phase 2: Anthropic HTML adapter, OpenAI and Cursor RSS adapters with HTML fallback, and official Hacker News API adapter; normalization and dedupe.
- [x] Phase 3: date window, relevance filter, classification, configurable ranking baseline, source-linked response and optional summary.
- [x] Phase 4: LangChain/OpenAI structured intent and grounded summarizer; tool schemas and helper functions.
- [x] Phase 5: Supabase schema and repositories for sources, articles and agent runs.
- [x] Phase 6: Slack HTTP URL verification/signature handling, plus a local Bolt Socket Mode runner for app mentions.
- [x] Phase 7: best-effort Phoenix OTLP trace, 30-case dataset and deterministic local eval command.
- [ ] Phase 8: configure external services, deploy to Vercel, and verify live Slack/Phoenix/Supabase path. TypeScript passes; Vitest and Next build are blocked locally by macOS rejecting unsigned native binaries.

## Acceptance criteria
- Source adapters return normalized articles and source-specific failure results.
- Default request covers the last 24 hours and returns at most five relevant results.
- Every result contains its original URL; source availability is reported.
- No external credential is required for unit tests.
- Deployment is not claimed until it is performed and verified.
