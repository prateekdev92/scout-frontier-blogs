import { NewsArticle } from '@/core/interfaces/news';
export function deduplicateArticles(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  return articles.filter((article) => { const key = article.url.replace(/\/$/, '').toLowerCase() || `${article.sourceId}:${article.externalId}` || article.title.toLowerCase().replace(/\W+/g, ' ').trim(); if (seen.has(key)) return false; seen.add(key); return true; });
}
