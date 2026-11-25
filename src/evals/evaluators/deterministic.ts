import { NewsArticle } from '@/core/interfaces/news';
export function evaluateResearch(input: { articles: NewsArticle[]; sourceIds: string[]; since: Date; limit: number }) {
  const checked = input.articles.length;
  const citationAccuracy = checked ? input.articles.filter((a) => { try { return new URL(a.url).protocol === 'https:'; } catch { return false; } }).length / checked : 1;
  const recency = checked ? input.articles.filter((a) => a.publishedAt && new Date(a.publishedAt) >= input.since).length / checked : 1;
  const sourceCorrectness = input.sourceIds.length && checked ? input.articles.filter((a) => input.sourceIds.includes(a.sourceId)).length / checked : 1;
  return { sourceCorrectness, recency, limitCompliance: checked <= input.limit, citationAccuracy };
}
