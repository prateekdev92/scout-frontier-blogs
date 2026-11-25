import { ChatOpenAI } from '@langchain/openai';
import { env } from '@/config/env';
import { NewsArticle } from '@/core/interfaces/news';
export type ArticleBrief = { summary: string; whyItMatters: string; technicalDetails?: string };
export async function summarizeArticle(article: NewsArticle): Promise<ArticleBrief> {
  if (!env.OPENAI_API_KEY) return sourceOnlyBrief(article);
  const model = new ChatOpenAI({ apiKey: env.OPENAI_API_KEY, model: process.env.OPENAI_MODEL ?? 'gpt-4.1-mini', temperature: 0, timeout: 20000, maxRetries: 1 });
  try {
    const result = await model.invoke([
      { role: 'system', content: 'Summarize only information present in the provided source metadata and excerpt. If details are absent, state that. Do not invent facts or dates. Return JSON with summary, whyItMatters, and optional technicalDetails.' },
      { role: 'user', content: JSON.stringify({ title: article.title, source: article.sourceName, publishedAt: article.publishedAt, excerpt: article.content ?? article.summary ?? '', url: article.url }) },
    ]);
    try { return JSON.parse(String(result.content)) as ArticleBrief; }
    catch { return { summary: String(result.content).slice(0, 500), whyItMatters: 'Potentially relevant development; consult the original source for context.' }; }
  } catch {
    console.warn('OpenAI summarization failed; using source-only summary.');
    return sourceOnlyBrief(article);
  }
}
function sourceOnlyBrief(article: NewsArticle): ArticleBrief {
  const excerpt = article.content ?? article.summary;
  if (article.sourceId === 'hackernews' && typeof article.score === 'number') {
    return { summary: `Hacker News recorded ${article.score} points for this discussion at retrieval time. The source page did not provide an article excerpt.`, whyItMatters: 'Community interest is a signal of discussion, not confirmation of factual importance.' };
  }
  if (excerpt) {
    return { summary: excerpt.replace(/\s+/g, ' ').slice(0, 360), whyItMatters: 'The source lists this as a recent AI development; consult the original article for its full scope and impact.' };
  }
  return { summary: 'The source listing provides this headline but no excerpt; open the original article for details.', whyItMatters: 'This is a recent item from an enabled source; its impact cannot be assessed from the retrieved metadata alone.' };
}
