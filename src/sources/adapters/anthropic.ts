import { NewsSource } from '@/core/interfaces/news';
import { fetchArticleLinks } from './html';
export const anthropicSource: NewsSource = { id: 'anthropic', name: 'Anthropic', fetchLatest: async (options) => {
  const pages = await Promise.allSettled(['https://www.anthropic.com/news', 'https://www.anthropic.com/research'].map((url) => fetchArticleLinks('anthropic', 'Anthropic', url, options)));
  const articles = pages.flatMap((p) => p.status === 'fulfilled' ? p.value : []);
  if (!articles.length && pages.every((p) => p.status === 'rejected')) throw new Error('Anthropic news and research pages could not be retrieved');
  return [...new Map(articles.map((a) => [a.url, a])).values()];
} };
