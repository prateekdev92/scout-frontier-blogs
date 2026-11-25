import { describe, expect, it } from 'vitest';
import { deduplicateArticles } from '@/pipeline/deduplicate';
import { isAiRelevant, classifyArticle } from '@/pipeline/classify';
import { normalizeArticles } from '@/pipeline/normalize';
import { rankArticles } from '@/pipeline/rank';
const article = (input: Record<string, unknown> = {}) => ({ sourceId: 'openai', sourceName: 'OpenAI', title: 'New AI model release', url: 'https://openai.com/index/model', fetchedAt: new Date().toISOString(), ...input }) as never;
describe('news pipeline', () => {
  it('normalizes valid article urls and drops malformed records', () => { expect(normalizeArticles([article()])).toHaveLength(1); expect(normalizeArticles([{ title: '' } as never])).toHaveLength(0); });
  it('deduplicates canonical urls', () => { expect(deduplicateArticles([article(), article({ title: 'Duplicate' })])).toHaveLength(1); });
  it('filters irrelevant Hacker News posts', () => { expect(isAiRelevant(article({ sourceId: 'hackernews', title: 'Ask HN about gardening' }))).toBe(false); });
  it('classifies AI model announcements and ranks results', () => { const items = rankArticles([article({ title: 'AI research paper' }), article({ title: 'New AI model release' })]); expect(items[0]?.categories).toContain('Product launches'); expect(classifyArticle(article())).toContain('New model releases'); });
});
