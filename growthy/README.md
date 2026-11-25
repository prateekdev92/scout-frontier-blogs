# GrowthY — AI News Scout

GrowthY researches current AI developments and replies to Slack mentions with source-linked summaries. Source retrieval is performed by code against Anthropic, OpenAI, Cursor, and the official Hacker News API. OpenAI and Cursor use their RSS feeds with page extraction fallback; Anthropic uses controlled official-page extraction. OpenAI is used to parse the request and summarize fetched metadata/excerpts; if quota is unavailable, GrowthY falls back to source-provided excerpts and clearly limited metadata summaries.

## Requirements

- Node.js 20 or newer and pnpm 10.
- OpenAI API key for LangChain intent parsing and AI summaries (optional; retrieval works without it).
- Supabase project for persistence (optional locally).
- Slack app credentials for Slack delivery.

## Local setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000` and check `http://localhost:3000/api/health`. For local Slack testing with Socket Mode, leave `pnpm dev` running and start `pnpm dev:slack` in a second terminal. Add credentials to `.env.local` as needed. Never expose server secrets through `NEXT_PUBLIC_*` variables.

## Environment configuration

- `OPENAI_API_KEY`: optional for local source-only mode; required for LLM-backed intent/summaries.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`: optional together; enables persistence. Keep the service role key server-side.
- `SLACK_BOT_TOKEN`, `SLACK_APP_TOKEN`: required for local Socket Mode (`SLACK_APP_TOKEN` needs the `connections:write` scope). `SLACK_SIGNING_SECRET` is required for HTTP Events API mode.
- `PHOENIX_COLLECTOR_ENDPOINT`: optional best-effort tracing endpoint. For Arize OTLP, also set `ARIZE_API_KEY` and `ARIZE_SPACE_ID`; for authenticated Phoenix deployments, use `PHOENIX_API_KEY`.
- `OPENAI_MODEL`: optional model override; defaults to `gpt-4.1-mini`.

## Supabase setup

Create a Supabase project, then run the migrations in order in its SQL Editor: `202611260001_initial_schema.sql`, then `202611260002_service_role_grants.sql`. The grant migration is needed if the initial schema was already applied. Configure the project URL and service-role key. RLS is enabled with no anonymous policies; the server-side service role performs writes.

## Slack setup

Create a Slack app, add `app_mentions:read` and `chat:write`, install it to your workspace, and configure an `app_mention` event subscription. For local development, enable Socket Mode, create an app-level token with `connections:write`, subscribe to `app_mention`, and run `pnpm dev:slack` alongside `pnpm dev`; this does not need ngrok or a Request URL. The Socket Mode listener has been added and locally connected. Top-level mentions receive channel messages; mentions inside threads receive replies in that thread. For Vercel deployment, turn Socket Mode off and use the HTTP Events API route with a Request URL. Set the request URL to `https://YOUR-VERCEL-DOMAIN/api/slack/events`. Set the bot token, signing secret, and bot user ID (`SLACK_BOT_USER_ID`) in Vercel. Invite GrowthY to a channel and mention it. Slack must reach the deployed HTTPS endpoint to complete Events API verification.

## Vercel deployment

Import this repository into Vercel, configure environment variables, deploy, and verify `/api/health`. For exact manual steps, see [docs/deployment.md](docs/deployment.md). For local Slack Socket Mode, leave `pnpm dev` running and start `pnpm dev:slack` in another terminal. The Request URL field is not used in Socket Mode. The Slack handler acknowledges quickly and schedules research work with Vercel `waitUntil`; set an appropriate Vercel function duration for your plan.

## Phoenix

Set `PHOENIX_COLLECTOR_ENDPOINT` to the OTLP HTTP collector endpoint. Arize OTLP uses `ARIZE_API_KEY` and `ARIZE_SPACE_ID`; Phoenix authenticated deployments use `PHOENIX_API_KEY`. Tracing failures are ignored so user responses still proceed.

## Validation and evaluations

```bash
pnpm typecheck
pnpm test
pnpm evals
pnpm build
```

The evaluation dataset contains 30 representative requests. `pnpm evals` checks the intent parser's time window and result count without API credentials. Tests use local data and do not need production secrets.

## Architecture

See [AGENTS.md](AGENTS.md) for implementation rules and [task_plan.md](task_plan.md) for current milestone status. Company page extraction is same-host and intentionally bounded; source markup may change. See [source access notes](docs/source-access.md). HN currently retrieves top stories, then filters for AI relevance and requested recency.

## Troubleshooting

- `Invalid Slack signature`: ensure the signing secret is correct and request body is unmodified by a proxy.
- No Slack reply: confirm bot scopes, app installation, channel invitation, token, and Vercel function logs.
- Empty news response: inspect per-source status in the reply; site markup and outbound network access may change.
- No Supabase writes: check both Supabase variables and ensure the migration ran.
- No Phoenix trace: confirm the collector's OTLP endpoint and authentication configuration.
