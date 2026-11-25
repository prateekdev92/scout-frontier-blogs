# Source access notes

| Source | Access method | Notes |
|---|---|---|
| Anthropic | Controlled HTML extraction from official `/news` and `/research` pages | No official RSS/API was established during implementation; publication date may be unavailable in extracted markup. |
| OpenAI | Official `https://openai.com/news/rss.xml`, HTML fallback at `/news/` | RSS feed endpoint located during implementation. |
| Cursor | `https://cursor.com/blog/rss.xml`, HTML fallback at `/blog` | Cursor staff have pointed users to the blog's `rss.xml`/`atom.xml` feed options; endpoint should be verified in production. |
| Hacker News | Official Firebase API `/v0/topstories.json` and `/v0/item/{id}.json` | Uses top stories, then applies recency and AI relevance filters. |

Feed endpoints and page markup can change. Adapter failures are returned per source so other sources can still answer.
