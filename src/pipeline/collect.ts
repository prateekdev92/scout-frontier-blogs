import { SourceResult } from '@/core/interfaces/news';
import { sources } from '@/sources/registry';
import { normalizeArticles } from './normalize';
import { deduplicateArticles } from './deduplicate';
import { isAiRelevant } from './classify';
import { rankArticles } from './rank';
export async function collectNews(options: { since: Date; sourceIds?: string[]; limit?: number; query?: string }) {
  const enabled = options.sourceIds?.length ? sources.filter((s) => options.sourceIds!.includes(s.id)) : sources;
  const results: SourceResult[] = await Promise.all(enabled.map(async (source) => { try { return { sourceId: source.id, sourceName: source.name, articles: await source.fetchLatest({ since: options.since, limit: 40 }) }; } catch (error) { return { sourceId: source.id, sourceName: source.name, articles: [], error: error instanceof Error ? error.message : 'Source request failed' }; } }));
  const queryTerms = options.query?.toLowerCase().split(/\s+/).filter((t) => t.length > 2) ?? [];
  const articles = rankArticles(deduplicateArticles(normalizeArticles(results.flatMap((r) => r.articles))).filter(isAiRelevant).filter((article) => {
    if (!queryTerms.length) return true; const text = `${article.title} ${article.content ?? ''} ${(article.categories ?? []).join(' ')}`.toLowerCase(); return queryTerms.some((term) => text.includes(term));
  }));
  return { articles: articles.slice(0, options.limit ?? 5), results };
}
