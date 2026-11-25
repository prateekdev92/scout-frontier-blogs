import { collectNews } from '@/pipeline/collect';
export async function searchBySource(sourceId: string, hours = 24) { return collectNews({ since: new Date(Date.now() - hours * 3600000), sourceIds: [sourceId] }); }
