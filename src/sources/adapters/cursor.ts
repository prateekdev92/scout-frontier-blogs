import { NewsSource } from '@/core/interfaces/news';
import { fetchArticleLinks } from './html';
import { fetchRssFeed } from './rss';
export const cursorSource: NewsSource = { id: 'cursor', name: 'Cursor', fetchLatest: async (options) => {
  try { return await fetchRssFeed('cursor', 'Cursor', 'https://cursor.com/blog/rss.xml', options); }
  catch (feedError) {
    try { return await fetchArticleLinks('cursor', 'Cursor', 'https://cursor.com/blog', options); }
    catch { throw new Error(`Cursor RSS and blog retrieval failed: ${feedError instanceof Error ? feedError.message : 'feed error'}`); }
  }
} };
