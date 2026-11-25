import { z } from 'zod';
export const toolSchemas = {
  fetch_latest_news: z.object({ hours: z.number().int().min(1).max(8760).default(24), limit: z.number().int().min(1).max(10).default(5) }),
  search_news: z.object({ query: z.string().min(1), hours: z.number().int().min(1).max(8760).default(24) }),
  search_by_source: z.object({ sourceId: z.enum(['anthropic', 'openai', 'cursor', 'hackernews']), hours: z.number().int().min(1).max(8760).default(24) }),
  search_by_topic: z.object({ topic: z.string().min(1), hours: z.number().int().min(1).max(8760).default(24) }),
  compare_developments: z.object({ sources: z.array(z.enum(['anthropic', 'openai', 'cursor', 'hackernews'])), topic: z.string().optional() }),
  get_article_details: z.object({ url: z.string().url() }),
};
export type NewsToolName = keyof typeof toolSchemas;
