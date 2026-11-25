import { createHmac, timingSafeEqual } from 'node:crypto';
export function verifySlackSignature(rawBody: string, timestamp: string | null, signature: string | null, secret?: string) {
  if (!timestamp || !signature || !secret || Math.abs(Date.now() / 1000 - Number(timestamp)) > 60 * 5) return false;
  const digest = `v0=${createHmac('sha256', secret).update(`v0:${timestamp}:${rawBody}`).digest('hex')}`;
  const a = Buffer.from(digest); const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
