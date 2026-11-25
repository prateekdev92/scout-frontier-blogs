import { collectNews } from '@/pipeline/collect';
export async function compareDevelopments(sourceIds: string[], topic?: string) { return collectNews({ since: new Date(Date.now() - 7 * 86400000), sourceIds, query: topic, limit: 10 }); }
