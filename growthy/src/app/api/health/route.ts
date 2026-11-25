import { NextResponse } from 'next/server';
import { hasSupabase } from '@/config/env';
import { env } from '@/config/env';
export function GET() { return NextResponse.json({ status: 'ok', service: 'growthy', configured: { openai: Boolean(env.OPENAI_API_KEY), supabase: hasSupabase, slack: Boolean(env.SLACK_BOT_TOKEN && (env.SLACK_SIGNING_SECRET || env.SLACK_APP_TOKEN)), socketMode: Boolean(env.SLACK_BOT_TOKEN && env.SLACK_APP_TOKEN), phoenix: Boolean(env.PHOENIX_COLLECTOR_ENDPOINT) } }); }
