import { collectNews } from '@/pipeline/collect';
export async function searchNews(query: string, hours = 24) { return collectNews({ since: new Date(Date.now() - hours * 3600000), query }); }
