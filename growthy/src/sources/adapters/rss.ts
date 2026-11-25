import { NewsArticle } from '@/core/interfaces/news';
const decodeXml = (value: string) => value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n))).replace(/\s+/g, ' ').trim();
const tag = (xml: string, names: string[]) => { for (const name of names) { const match = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i')); if (match) return decodeXml(match[1]!); } return undefined; };
export async function fetchRssFeed(id: string, name: string, feedUrl: string, options: { since?: Date; limit?: number } = {}): Promise<NewsArticle[]> {
  const response = await fetch(feedUrl, { headers: { 'user-agent': 'GrowthY/0.1 (+news research assistant)', accept: 'application/atom+xml, application/rss+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(12000), next: { revalidate: 300 } } as RequestInit);
  if (!response.ok) throw new Error(`${name} feed returned HTTP ${response.status}`);
  const xml = await response.text();
  const entries = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
  return entries.flatMap(([, , item]) => {
    const title = tag(item!, ['title']);
    const href = item!.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i)?.[1];
    const link = href ?? tag(item!, ['link']);
    const rawDate = tag(item!, ['pubDate', 'published', 'updated', 'dc:date', 'date']);
    const timestamp = rawDate && !Number.isNaN(Date.parse(rawDate)) ? new Date(rawDate).toISOString() : undefined;
    if (!title || !link || (options.since && timestamp && new Date(timestamp) < options.since)) return [];
    try {
      const url = new URL(link, feedUrl).href;
      const description = tag(item!, ['description', 'summary', 'content:encoded', 'content']);
      return [{ sourceId: id, sourceName: name, title, url, publishedAt: timestamp, fetchedAt: new Date().toISOString(), summary: description?.slice(0, 1200), content: description?.slice(0, 1200), externalId: tag(item!, ['guid', 'id']) } satisfies NewsArticle];
    } catch { return []; }
  }).slice(0, options.limit ?? 30);
}
