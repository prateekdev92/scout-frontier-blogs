import { ArticleBrief } from '@/pipeline/summarize';
import { NewsArticle, SourceResult } from '@/core/interfaces/news';
export async function formatResearchResponse(items: { article: NewsArticle; brief: ArticleBrief }[], sources: SourceResult[]): Promise<string> {
  const lines = items.length ? await Promise.all(items.map(async ({ article, brief }, index) => {
    const date = article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' }) : 'Date unavailable';
    return `*${index + 1}. <${article.url}|${escapeSlack(article.title)}>*\n_${escapeSlack(article.sourceName)} · ${date}_\n${escapeSlack(brief.summary)}\n*Why it matters:* ${escapeSlack(brief.whyItMatters)}${brief.technicalDetails ? `\n*Technical details:* ${escapeSlack(brief.technicalDetails)}` : ''}`;
  })) : ['No matching AI developments were found in the requested period.'];
  const checked = sources.map((s) => s.error ? `${s.sourceName}: failed (${s.error})` : `${s.sourceName}: checked (${s.articles.length})`).join(' · ');
  return `${lines.join('\n\n')}\n\n_Sources checked: ${escapeSlack(checked)}_`;
}
function escapeSlack(value: string) { return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
