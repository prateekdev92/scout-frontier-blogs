import { NewsSource } from '@/core/interfaces/news';
import { fetchArticleLinks } from './html';
import { fetchRssFeed } from './rss';
export const openaiSource: NewsSource = { id: 'openai', name: 'OpenAI', fetchLatest: async (options) => {
  try { return await fetchRssFeed('openai', 'OpenAI', 'https://openai.com/news/rss.xml', options); }
  catch (feedError) {
    try { return await fetchArticleLinks('openai', 'OpenAI', 'https://openai.com/news/', options); }
    catch { throw new Error(`OpenAI RSS and news page retrieval failed: ${feedError instanceof Error ? feedError.message : 'feed error'}`); }
  }
} };
