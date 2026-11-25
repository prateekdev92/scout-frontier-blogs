import { z } from 'zod';
import { ChatOpenAI } from '@langchain/openai';
import { env } from '@/config/env';
export const ResearchIntentSchema = z.object({ sourceIds: z.array(z.enum(['anthropic', 'openai', 'cursor', 'hackernews'])), topic: z.string().optional(), hours: z.number().int().min(1).max(8760), limit: z.number().int().min(1).max(10), developmentType: z.string().optional() });
export async function parseResearchIntent(request: string) {
  const defaultHours = (() => {
    const unit = request.match(/\b(\d+)\s*(hours?|days?)\b/i);
    if (unit) return Math.min(8760, Number(unit[1]) * (/day/i.test(unit[2]!) ? 24 : 1));
    if (/\b(week|seven days|7 days)\b/i.test(request)) return 168;
    if (/\b(this month|30 days)\b/i.test(request)) return 720;
    return 24;
  })();
  const defaultIntent = { sourceIds: [] as ('anthropic'|'openai'|'cursor'|'hackernews')[], topic: undefined as string | undefined, hours: defaultHours, limit: Number(request.match(/\b(?:top|show)\s+(\d{1,2})\b/i)?.[1] ?? 5), developmentType: undefined as string | undefined };
  const sourceMap: Record<string, string> = { anthropic: 'anthropic', openai: 'openai', cursor: 'cursor', 'hacker news': 'hackernews' };
  const found = Object.entries(sourceMap).filter(([name]) => request.toLowerCase().includes(name)).map(([, id]) => id);
  if (!env.OPENAI_API_KEY) return { ...defaultIntent, sourceIds: found, topic: /\b(?:about|in|for)\s+([\w -]+)/i.exec(request)?.[1] };
  const model = new ChatOpenAI({ apiKey: env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL ?? 'gpt-4.1-mini', temperature: 0, timeout: 20000, maxRetries: 1 }).withStructuredOutput(ResearchIntentSchema);
  try { return await model.invoke(`Extract source, topic, hours, result count, and development type from this request. Default hours to 24, sources to empty (all), and count to 5. Current-news evidence must come only from fetched links. Request: ${request}`); }
  catch { return { ...defaultIntent, sourceIds: found }; }
}
