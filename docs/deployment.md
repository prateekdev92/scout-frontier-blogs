# Deployment guide

The steps below configure GrowthY for production. Dashboard actions are manual; deployment and tests are performed by the operator.

## 1. OpenAI (manual)

1. Create an API key in the OpenAI platform and enable billing for the project.
2. In Vercel → Project → Settings → Environment Variables, add `OPENAI_API_KEY` for Production, Preview, and Development as appropriate.
3. Optionally set `OPENAI_MODEL` to an available model supported by your account. The default is `gpt-4.1-mini`.

## 2. Supabase (manual)

1. Create a Supabase project.
2. In Project Settings → API, copy the Project URL and service-role key.
3. In SQL Editor, run the complete migration at `supabase/migrations/202611260001_initial_schema.sql`.
4. Confirm the `sources`, `articles`, and `agent_runs` tables exist. RLS is enabled and no anonymous policies are created.
5. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel. Do not expose the service-role key to browser code.

## 3. Slack (manual)

1. Create a Slack app at [api.slack.com/apps](https://api.slack.com/apps).
2. Under OAuth & Permissions, add bot scopes `app_mentions:read` and `chat:write`.
3. Install the app to the workspace; copy the Bot User OAuth Token (`xoxb-…`).
4. Under Basic Information, copy the Signing Secret.
5. Under Event Subscriptions, enable events and subscribe to the bot event `app_mention`. For Vercel HTTP delivery, set the Request URL to `https://YOUR-VERCEL-DOMAIN/api/slack/events`; Slack sends a URL verification challenge which this route handles. Local development can instead use Socket Mode with `pnpm dev:slack` and no Request URL. The equivalent `/slack/events` alias is available for HTTP tunnel testing.
6. Subscribe to the bot event `app_mention` and save changes.
7. Add `SLACK_BOT_TOKEN`, `SLACK_SIGNING_SECRET`, and `SLACK_BOT_USER_ID` to Vercel. For local Socket Mode, create an app-level token with `connections:write` and add it as `SLACK_APP_TOKEN` in `.env.local`.
8. Invite GrowthY to the target channel. Direct messages are not separately subscribed in this MVP.

## 4. Vercel (manual)

1. Push the project to GitHub.
2. In Vercel, choose Add New → Project and import the repository. If this project is nested under a monorepo, set the Root Directory to `growthy`.
3. Set all environment variables from the steps above. Add optional Phoenix variables if configured.
4. Deploy. Copy the production domain and return to the Slack Event Subscriptions URL if it differs.
5. Verify `https://YOUR-VERCEL-DOMAIN/api/health` reports `status: ok` and expected integration configuration booleans.
6. Adjust the route's Vercel function duration for your plan if external retrieval plus summaries exceed its available execution time. Slack acknowledgement is immediate; processing continues using `waitUntil` within the function invocation.

## 5. Arize Phoenix (manual, optional)

1. Create/open a Phoenix project with an OTLP HTTP collector endpoint.
2. Set `PHOENIX_COLLECTOR_ENDPOINT` to the OTLP HTTP endpoint. The exporter accepts a host, `/v1`, or full `/v1/traces` URL.
3. For Arize OTLP, set `ARIZE_API_KEY` and `ARIZE_SPACE_ID`; the exporter sends `arize-api-key` and `arize-space-id` headers. For authenticated Phoenix deployments, set `PHOENIX_API_KEY` and the exporter sends a Bearer authorization header.
4. Redeploy, send a Slack test mention, then inspect the Arize/Phoenix project for a `growthy.research` span.
5. Tracing is best-effort; inspect Vercel logs and collector configuration if no span appears.

## 6. End-to-end check

Mention GrowthY in an invited channel:

```text
@GrowthY Get me the latest AI news from the last 24 hours.
```

Confirm the bot replies in the thread, each result links to its source, and the footer reports checked/failed sources. When configured, verify article and run rows in Supabase and a trace in Phoenix. Source pages may have no machine-readable publication date; those items are labeled `Date unavailable`. Do not interpret this check as complete until each external system is inspected.

## Local commands

```bash
pnpm install
cp .env.example .env.local
pnpm dev
pnpm typecheck
pnpm test
pnpm evals
pnpm build
```
