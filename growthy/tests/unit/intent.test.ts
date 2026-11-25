import { describe, expect, it } from 'vitest';
import { parseResearchIntent } from '@/agent/runtime/langchain-runtime';
describe('research intent defaults', () => {
  it('uses a 24 hour window and five results by default', async () => { const result = await parseResearchIntent('Get me the latest AI news'); expect(result.hours).toBe(24); expect(result.limit).toBe(5); });
  it('recognizes a requested source and time range', async () => { const result = await parseResearchIntent('Top 3 OpenAI updates from 48 hours'); expect(result.sourceIds).toContain('openai'); expect(result.hours).toBe(48); expect(result.limit).toBe(3); });
});
