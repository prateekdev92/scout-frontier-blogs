import { parseResearchIntent } from './langchain-runtime';
import { collectNews } from '@/pipeline/collect';
import { summarizeArticle } from '@/pipeline/summarize';
import { formatResearchResponse } from '@/slack/formatter';
export async function runResearch(request: string) {
  const intent = await parseResearchIntent(request);
  const { articles, results } = await collectNews({ since: new Date(Date.now() - intent.hours * 3_600_000), sourceIds: intent.sourceIds, limit: intent.limit, query: intent.topic });
  const briefs = await Promise.all(articles.map(async (article) => ({ article, brief: await summarizeArticle(article) })));
  const selectedArticles = briefs.map(({ article, brief }) => ({ ...article, summary: brief.summary }));
  return { response: await formatResearchResponse(briefs, results), articles: selectedArticles, results };
}
