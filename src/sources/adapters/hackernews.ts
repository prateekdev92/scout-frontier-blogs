import { NewsArticle, NewsSource } from '@/core/interfaces/news';
const API = 'https://hacker-news.firebaseio.com/v0';
export const hackerNewsSource: NewsSource = { id: 'hackernews', name: 'Hacker News', fetchLatest: async (options = {}) => {
  const since = options.since?.getTime() ?? Date.now() - 24 * 60 * 60 * 1000;
  const idsResponse = await fetch(`${API}/topstories.json`, { signal: AbortSignal.timeout(10000), next: { revalidate: 120 } } as RequestInit);
  if (!idsResponse.ok) throw new Error(`Hacker News returned HTTP ${idsResponse.status}`);
  const ids = (await idsResponse.json() as number[]).slice(0, Math.min(options.limit ?? 40, 60));
  const stories = await Promise.all(ids.map(async (id) => {
    try { const r = await fetch(`${API}/item/${id}.json`, { signal: AbortSignal.timeout(8000), next: { revalidate: 120 } } as RequestInit); return r.ok ? await r.json() as Record<string, unknown> : null; } catch { return null; }
  }));
  return stories.filter((s): s is Record<string, unknown> => Boolean(s && typeof s.title === 'string' && typeof s.url === 'string' && Number(s.time) * 1000 >= since))
    .map((s): NewsArticle => ({ sourceId: 'hackernews', sourceName: 'Hacker News', title: String(s.title), url: String(s.url), author: typeof s.by === 'string' ? s.by : undefined, publishedAt: new Date(Number(s.time) * 1000).toISOString(), fetchedAt: new Date().toISOString(), externalId: String(s.id), content: typeof s.text === 'string' ? s.text.slice(0, 2000) : undefined, summary: `${String(s.score ?? 0)} points, ${String(s.descendants ?? 0)} comments`, score: Number(s.score ?? 0) }));
} };
