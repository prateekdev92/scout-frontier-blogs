import { NewsArticle, NewsArticleSchema } from '@/core/interfaces/news';
export function normalizeArticles(articles: NewsArticle[]): NewsArticle[] {
  return articles.flatMap((article) => { const parsed = NewsArticleSchema.safeParse(article); return parsed.success ? [{ ...parsed.data, title: parsed.data.title.trim(), url: new URL(parsed.data.url).href }] : []; });
}
