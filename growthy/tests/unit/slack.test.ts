import { describe, expect, it } from 'vitest';
import { formatResearchResponse } from '@/slack/formatter';
import { verifySlackSignature } from '@/slack/events';
import { createHmac } from 'node:crypto';
describe('Slack helpers', () => {
  it('verifies Slack request signatures', () => { const timestamp = `${Math.floor(Date.now() / 1000)}`; const body = '{}'; const signature = `v0=${createHmac('sha256','secret').update(`v0:${timestamp}:${body}`).digest('hex')}`; expect(verifySlackSignature(body,timestamp,signature,'secret')).toBe(true); });
  it('includes links and availability information', async () => { const text = await formatResearchResponse([], [{ sourceId: 'cursor', sourceName: 'Cursor', articles: [], error: 'timeout' }]); expect(text).toContain('Sources checked'); expect(text).toContain('failed'); });
});
