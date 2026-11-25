import { NewsArticle } from '@/core/interfaces/news';
export async function fetchArticleLinks(id: string, name: string, baseUrl: string, options: { since?: Date; limit?: number } = {}): Promise<NewsArticle[]> {
  const response = await fetch(baseUrl, { headers: { 'user-agent': 'GrowthY/0.1 (+news research assistant)', accept: 'text/html' }, signal: AbortSignal.timeout(12000), next: { revalidate: 300 } } as RequestInit);
  if (!response.ok) throw new Error(`${name} returned HTTP ${response.status}`);
  const html = await response.text();
  const base = new URL(baseUrl);
  const links = new Map<string, NewsArticle>();
  const titleFrom = (chunk: string) => (chunk.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? chunk.replace(/<[^>]+>/g, ' ')).replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
  const re = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(re)) {
    try {
      const url = new URL(match[1]!, base);
      url.hash = '';
      if (url.hostname !== base.hostname || url.pathname === base.pathname || /\.(png|jpg|svg|css|js)$/i.test(url.pathname)) continue;
      const title = titleFrom(match[2]!);
      if (title.length < 15 || title.length > 240 || /^(read more|learn more|home|subscribe)$/i.test(title)) continue;
      const parent = html.slice(Math.max(0, (match.index ?? 0) - 900), (match.index ?? 0) + match[0].length + 900);
      const dateText = parent.match(/(?:datetime|datePublished)[=:" ]+([0-9T:.+Z-]{10,25})/i)?.[1];
      const publishedAt = dateText && !Number.isNaN(Date.parse(dateText)) ? new Date(dateText).toISOString() : undefined;
      if (options.since && publishedAt && new Date(publishedAt) < options.since) continue;
      links.set(url.href, { sourceId: id, sourceName: name, title, url: url.href, publishedAt, fetchedAt: new Date().toISOString() });
    } catch { /* Ignore malformed URLs. */ }
  }
  return [...links.values()].slice(0, options.limit ?? 30);
}
