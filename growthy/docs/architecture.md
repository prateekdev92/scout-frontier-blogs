# Architecture

Slack Events API → Next.js route → HMAC signature check and immediate acknowledgement → Vercel `waitUntil` research task → LangChain intent parsing → deterministic parallel source adapters → normalize/dedupe/date and AI relevance filters/rank → grounded summaries → Supabase persistence → Slack thread reply. Phoenix receives best-effort trace export.

Sources report independent success/failure. The current company adapters constrain HTML links to each official host. Hacker News uses the official Firebase API's top stories endpoint. The LLM never supplies current-news evidence.
