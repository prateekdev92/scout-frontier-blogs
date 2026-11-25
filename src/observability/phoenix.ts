import { env } from '@/config/env';
export async function recordPhoenixRun(runId: string, input: Record<string, unknown>) {
  if (!env.PHOENIX_COLLECTOR_ENDPOINT) return;
  try {
    const endpoint = env.PHOENIX_COLLECTOR_ENDPOINT.replace(/\/$/, '');
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (env.ARIZE_API_KEY && env.ARIZE_SPACE_ID) {
      headers['arize-api-key'] = env.ARIZE_API_KEY;
      headers['arize-space-id'] = env.ARIZE_SPACE_ID;
    } else if (env.PHOENIX_API_KEY) headers.authorization = `Bearer ${env.PHOENIX_API_KEY}`;
    const tracesUrl = endpoint.endsWith('/v1/traces') ? endpoint : endpoint.endsWith('/v1') ? `${endpoint}/traces` : `${endpoint}/v1/traces`;
    await fetch(tracesUrl, { method: 'POST', headers, body: JSON.stringify({ resourceSpans: [{ resource: { attributes: [{ key: 'service.name', value: { stringValue: 'growthy' } }, { key: 'growthy.run_id', value: { stringValue: runId } }, { key: 'openinference.project.name', value: { stringValue: 'growthy' } }] }, scopeSpans: [{ spans: [{ traceId: runId.replace(/-/g, '').padEnd(32, '0').slice(0, 32), spanId: runId.replace(/-/g, '').padStart(16, '0').slice(-16), name: 'growthy.research', kind: 1, startTimeUnixNano: `${BigInt(Date.now()) * 1000000n}`, endTimeUnixNano: `${BigInt(Date.now()) * 1000000n}`, attributes: Object.entries(input).map(([key, value]) => ({ key: `growthy.${key}`, value: { stringValue: String(value).slice(0, 1000) } })) }] }] }] }), signal: AbortSignal.timeout(1500) });
  } catch { /* Observability must never block Slack delivery. */ }
}
