import { NextResponse } from 'next/server';
import { waitUntil } from '@vercel/functions';
import { env } from '@/config/env';
import { verifySlackSignature } from '@/slack/events';
import { handleSlackMention } from '@/slack/handle-mention';
type SlackEvent = { type?: string; challenge?: string; event_id?: string; event?: { type?: string; user?: string; text?: string; channel?: string; ts?: string; thread_ts?: string; bot_id?: string }; team_id?: string };
const seen = new Map<string, number>();
export const maxDuration = 300;
export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifySlackSignature(raw, request.headers.get('x-slack-request-timestamp'), request.headers.get('x-slack-signature'), env.SLACK_SIGNING_SECRET)) return NextResponse.json({ error: 'Invalid Slack signature' }, { status: 401 });
  let payload: SlackEvent; try { payload = JSON.parse(raw) as SlackEvent; } catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }
  if (payload.type === 'url_verification' && payload.challenge) return NextResponse.json({ challenge: payload.challenge });
  const event = payload.event;
  if (!event || event.type !== 'app_mention' || event.user === env.SLACK_BOT_USER_ID || !event.channel || !event.text) return NextResponse.json({ ok: true });
  const eventId = payload.event_id;
  if (eventId && seen.has(eventId)) return NextResponse.json({ ok: true, duplicate: true });
  if (eventId) { seen.set(eventId, Date.now()); for (const [key, at] of seen) if (Date.now() - at > 600_000) seen.delete(key); }
  const work = handleSlackMention({ channel: event.channel, text: event.text, user: event.user, workspaceId: payload.team_id, threadTs: event.thread_ts });
  if (process.env.VERCEL) waitUntil(work);
  else void work; // Keep the local Next.js process working while Slack receives its fast acknowledgement.
  return NextResponse.json({ ok: true });
}
