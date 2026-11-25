import { NewsArticle } from '@/core/interfaces/news';
import { supabase } from '@/database/client';
export async function saveArticles(articles: NewsArticle[]) {
  if (!supabase || articles.length === 0) return;
  const rows = articles.map((article) => ({ source_id: article.sourceId, external_id: article.externalId ?? null, title: article.title, canonical_url: article.url, author: article.author ?? null, published_at: article.publishedAt ?? null, fetched_at: article.fetchedAt, summary: article.summary ?? null, content_excerpt: article.content?.slice(0, 1500) ?? null, categories: article.categories ?? [], relevance_score: article.score ?? null, importance_score: article.score ?? null }));
  const { error } = await supabase.from('articles').upsert(rows, { onConflict: 'canonical_url', ignoreDuplicates: true });
  if (error) throw new Error(`Article persistence failed: ${error.message}`);
}
