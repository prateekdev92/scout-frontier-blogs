import { collectNews } from '@/pipeline/collect';
export async function fetchLatestNews(hours = 24, limit = 5) { return collectNews({ since: new Date(Date.now() - hours * 3600000), limit }); }
