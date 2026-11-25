import { env } from '@/config/env';
export async function postSlackMessage(channel: string, text: string, threadTs?: string) {
  if (!env.SLACK_BOT_TOKEN) throw new Error('SLACK_BOT_TOKEN is not configured');
  const chunks = text.match(/[\s\S]{1,3500}(?:\n\n|$)/g) ?? [text];
  for (const [index, chunk] of chunks.entries()) {
    const response = await fetch('https://slack.com/api/chat.postMessage', { method: 'POST', headers: { authorization: `Bearer ${env.SLACK_BOT_TOKEN}`, 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ channel, text: chunk.trim(), ...(threadTs ? { thread_ts: threadTs } : {}), mrkdwn: true }) });
    const result = await response.json() as { ok: boolean; error?: string };
    if (!response.ok || !result.ok) throw new Error(`Slack message failed${result.error ? `: ${result.error}` : ''}`);
    if (index < chunks.length - 1) threadTs = threadTs ?? undefined;
  }
}
