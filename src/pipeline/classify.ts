import { NewsArticle } from '@/core/interfaces/news';
const tags: Record<string, RegExp> = {
  'New model releases': /\b(model|gpt|claude|gemini|llm)\b.*\b(release|launch|available|announce|preview)\b/i,
  'AI research breakthroughs': /\b(research|paper|benchmark|reasoning|training)\b/i,
  'AI agents': /\b(agent|agents|autonomous)\b/i, 'Coding agents': /\b(coding agent|code agent|developer agent|cursor|windsurf)\b/i,
  'Developer tools': /\b(developer tool|coding|ide|editor|sdk)\b/i, 'AI infrastructure': /\b(gpu|inference|compute|infrastructure|chip)\b/i,
  'AI safety': /\b(safety|alignment|interpretability|red team)\b/i, 'Product launches': /\b(launch|release|introduc|announce|available)\b/i,
  'Funding and M&A': /\b(funding|raised|acquisition|acquire|merger)\b/i, 'Open-source releases': /\b(open.source|github|weights|license)\b/i,
  'Industry announcements': /\b(partnership|announces|announcement)\b/i,
};
export function classifyArticle(article: NewsArticle): string[] { const text = `${article.title} ${article.summary ?? ''} ${article.content ?? ''}`; return Object.entries(tags).filter(([, pattern]) => pattern.test(text)).map(([tag]) => tag); }
export function isAiRelevant(article: NewsArticle): boolean { return article.sourceId !== 'hackernews' || /\b(ai|artificial intelligence|llm|language model|machine learning|agent|gpt|claude|gemini|neural|inference)\b/i.test(`${article.title} ${article.content ?? ''}`); }
