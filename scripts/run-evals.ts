import cases from '../src/evals/datasets/research-requests.json';
import { parseResearchIntent } from '../src/agent/runtime/langchain-runtime';
const failures: string[] = [];
for (const testCase of cases) {
  const result = await parseResearchIntent(testCase.request);
  if (result.hours !== testCase.hours || result.limit !== testCase.limit) failures.push(`${testCase.request}: expected ${testCase.hours}h/${testCase.limit}, got ${result.hours}h/${result.limit}`);
}
console.log(JSON.stringify({ total: cases.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;
