import { runResearch } from '@/agent/runtime/agent';
import { createRun, finishRun } from '@/database/repositories/runs.repository';
import { saveArticles } from '@/database/repositories/articles.repository';
import { recordPhoenixRun } from '@/observability/phoenix';
import { postSlackMessage } from '@/slack/client';

export type SlackMention = {
  channel: string;
  text: string;
  user?: string;
  workspaceId?: string;
  threadTs?: string;
};

export async function handleSlackMention(mention: SlackMention) {
  const runId = crypto.randomUUID();
  const threadTs = mention.threadTs;
  let canPersistRun = true;
  console.log("GrowthY research started.");
  try {
    await createRun({ id: runId, userId: mention.user, workspaceId: mention.workspaceId, request: mention.text, status: 'running' });
  } catch {
    canPersistRun = false;
    console.error('GrowthY could not create the Supabase run record.');
  }

  try {
    const result = await runResearch(mention.text.replace(/<@[^>]+>/g, '').trim());
    const retrieved = result.results.reduce((count, source) => count + source.articles.length, 0);
    console.log(`GrowthY research completed with ${result.articles.length} selected article(s).`);
    try { await saveArticles(result.articles); } catch { console.error('GrowthY could not persist selected articles.'); }
    if (canPersistRun) await finishRun(runId, { status: 'completed', articlesRetrieved: retrieved, articlesSelected: result.articles.length }).catch(() => console.error('GrowthY could not complete the Supabase run record.'));
    await recordPhoenixRun(runId, { request: mention.text, retrieved, selected: result.articles.length, sourceStatus: result.results.map((source) => `${source.sourceId}:${source.error ? 'failed' : 'ok'}`).join(',') });
    await postSlackMessage(mention.channel, result.response, threadTs);
    console.log("GrowthY posted the research response to Slack.");
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "UnknownError";
    console.error(`GrowthY research failed (${errorType}).`);
    if (canPersistRun) await finishRun(runId, { status: 'failed', articlesRetrieved: 0, articlesSelected: 0, error: 'Research failed' }).catch(() => undefined);
    await recordPhoenixRun(runId, { error: 'Research failed' });
    await postSlackMessage(mention.channel, 'I could not complete that news search. Please try again shortly.', threadTs).catch(() => undefined);
  }
}
