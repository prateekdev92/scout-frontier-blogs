import { createRequire } from 'node:module';
import { App, LogLevel } from '@slack/bolt';

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require('@next/env') as typeof import('@next/env');
loadEnvConfig(process.cwd());
const { env } = await import('../src/config/env');
const { handleSlackMention } = await import('../src/slack/handle-mention');
if (!env.SLACK_BOT_TOKEN || !env.SLACK_APP_TOKEN) {
  throw new Error('Socket Mode needs SLACK_BOT_TOKEN and SLACK_APP_TOKEN in .env.local');
}

const app = new App({ token: env.SLACK_BOT_TOKEN, appToken: env.SLACK_APP_TOKEN, socketMode: true, logLevel: LogLevel.INFO });
const botIdentity = await app.client.auth.test();
app.use(async ({ body, next }) => {
  const eventType = (body as { event?: { type?: string } }).event?.type;
  if (eventType) console.log(`GrowthY received Slack event: ${eventType}`);
  await next();
});
app.event('app_mention', async ({ event, body }) => {
  const mention = event as typeof event & { channel?: string; text?: string; user?: string; thread_ts?: string; bot_id?: string };
  console.log("GrowthY app_mention payload:", JSON.stringify({ hasChannel: Boolean(mention.channel), hasText: Boolean(mention.text), hasBotId: Boolean(mention.bot_id), senderIsBot: mention.user === botIdentity.user_id }));
  if (mention.user === botIdentity.user_id || !mention.channel || !mention.text) return;
  void handleSlackMention({ channel: mention.channel, text: mention.text, user: mention.user, workspaceId: body.team_id, threadTs: mention.thread_ts });
});

await app.start();
console.log('GrowthY is connected to Slack using Socket Mode. Press Ctrl+C to stop.');
