import { z } from 'zod';
export const NewsArticleSchema = z.object({
  id: z.string().optional(), sourceId: z.string(), sourceName: z.string(), title: z.string().min(1),
  url: z.string().url(), author: z.string().optional(), publishedAt: z.string().optional(),
  fetchedAt: z.string(), summary: z.string().optional(), content: z.string().optional(),
  categories: z.array(z.string()).optional(), externalId: z.string().optional(), score: z.number().optional(),
});
export type NewsArticle = z.infer<typeof NewsArticleSchema>;
export interface NewsSource { id: string; name: string; fetchLatest(options?: { since?: Date; limit?: number }): Promise<NewsArticle[]>; }
export interface SourceResult { sourceId: string; sourceName: string; articles: NewsArticle[]; error?: string; }
