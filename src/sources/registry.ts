import { NewsSource } from '@/core/interfaces/news';
import { anthropicSource } from './adapters/anthropic';
import { openaiSource } from './adapters/openai';
import { cursorSource } from './adapters/cursor';
import { hackerNewsSource } from './adapters/hackernews';
export const sources: NewsSource[] = [anthropicSource, openaiSource, cursorSource, hackerNewsSource];
export const sourceById = (id: string) => sources.find((source) => source.id === id);
