# GrowthY engineering guide

## Overview
GrowthY is an on-demand AI news research assistant delivered through Slack. The source adapters perform deterministic live retrieval; LangChain/OpenAI interpret requests and summarize fetched evidence. Never use model memory as evidence of current news.

## Architecture and folders
- `src/sources`: one independent adapter per source; validate and normalize output.
- `src/pipeline`: retrieval orchestration, normalization, date filtering, deduplication, relevance, rank and response preparation.
- `src/agent`: intent and summarization prompts/runtime.
- `src/slack`: signature validation, message formatting, and Web API delivery.
- `src/database`: service-role Supabase client and repositories.
- `src/observability`: best-effort Phoenix tracing.
- `src/evals`: versioned cases and deterministic evaluators.
- `supabase/migrations`: schema changes.

## Stack and commands
TypeScript, Next.js App Router, pnpm, Zod, LangChain JS/OpenAI, Supabase, Slack Events API and local Socket Mode (Bolt), Phoenix OTLP, Vitest.
- `pnpm dev`, `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm evals`

## Standards and security
Use strict TypeScript and Zod at external boundaries. Keep secrets server-side and never log tokens, signatures, or article bodies. Validate Slack signatures against the exact raw body with timestamp replay protection. Acknowledge Slack quickly and process using Vercel `waitUntil`. Avoid storing full copyrighted articles; persist metadata, short permitted excerpts, generated summaries, and original URLs. Report per-source errors without fabricating results.

## Source adapter rules
Prefer documented APIs and official feeds. Do not invent endpoints. Bound request duration, use conservative retrieval limits, validate fields, tolerate missing dates, preserve canonical source URLs, and fail clearly. HTML parsing is a controlled fallback for the initial company pages; add a source only after verifying its interface.

## Deployment constraints
Deploy on Vercel; persist with Supabase; no persistent process or worker. OpenAI and Phoenix are optional locally. Slack/Supabase integrations require secrets. Keep database service-role access server-only. Respect serverless function duration and external API timeouts.
