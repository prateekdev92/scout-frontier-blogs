# Multi-agent orchestration — revision notes

## 1. Mental model

- **Agent:** model + instructions + tools + execution environment.
- **Harness:** infrastructure that manages execution, context, tools, permissions and state.
- **Orchestrator:** decides which agent executes, when, with what input, and how results are combined.
- **LangGraph:** graph-based runtime and orchestration primitives.
- **Vercel AI SDK:** composable agent loops; application-defined delegation or workflows.
- **Claude Agent SDK:** prebuilt harness with native subagent delegation.

Both Vercel and Anthropic support LLM-driven and application-controlled orchestration. The difference is how much delegation machinery the SDK provides.

## 2. High-level architecture — Neo Cadence

```mermaid
flowchart TD
    U[User or scheduled trigger] --> S[Cadence supervisor]
    S --> A[Sprint agent]
    S --> B[Risk agent]
    S --> C[Research agent]
    A --> T[Tasket MCP]
    B --> D[Tasket and Slack MCP]
    C --> E[Drive MCP]
    A --> R[Consolidated assessment]
    B --> R
    C --> R
    R --> H[Human approval for proposed actions]
```

The supervisor plans, delegates and synthesizes. Specialists have separate instructions and tool sets. The output contains progress, blockers, evidence and recommendations.

## 3. Vercel AI SDK — dynamic orchestration

### Level 1: Initialize specialist agents

```typescript
import { ToolLoopAgent, tool } from 'ai';
import { z } from 'zod';

// Step 1: Create independent specialist agent instances.
// model and connector tools are application-provided dependencies.
const sprintAgent = new ToolLoopAgent({
  model,
  instructions: 'Analyse sprint progress and velocity. Cite ticket IDs.',
  tools: { getTickets: getTicketsTool }
});

const riskAgent = new ToolLoopAgent({
  model,
  instructions: 'Identify blockers, dependencies and delivery risks.',
  tools: {
    getDependencies: getDependenciesTool,
    getBlockedTickets: getBlockedTicketsTool
  }
});

const researchAgent = new ToolLoopAgent({
  model,
  instructions: 'Research historical project context.',
  tools: { searchDocuments: searchDocumentsTool }
});
```

### Level 2: Register specialists as supervisor tools

```typescript
// Step 2: Define the supervisor and its delegation capabilities.
const supervisor = new ToolLoopAgent({
  model,
  instructions: `You are Cadence, a technical program manager.
    Delegate work to specialists and consolidate findings.
    Cite ticket IDs and disclose missing evidence.`,
  tools: {
    analyseSprint: tool({
      description: 'Analyse sprint progress',
      inputSchema: z.object({ task: z.string() }),
      // Step 3: Invoke the specialist when the model selects this tool.
      execute: async ({ task }) => {
        const result = await sprintAgent.generate({ prompt: task });
        return result.text;
      }
    }),
    assessRisks: tool({
      description: 'Identify delivery risks',
      inputSchema: z.object({ task: z.string() }),
      execute: async ({ task }) => {
        const result = await riskAgent.generate({ prompt: task });
        return result.text;
      }
    }),
    researchContext: tool({
      description: 'Research historical project context',
      inputSchema: z.object({ task: z.string() }),
      execute: async ({ task }) => {
        const result = await researchAgent.generate({ prompt: task });
        return result.text;
      }
    })
  }
});

// Step 4: Start the supervisor loop with a goal.
const result = await supervisor.generate({
  prompt: 'Assess delivery readiness for Sprint 24'
});

// Step 5: Consume the consolidated output.
console.log(result.text);
```

**Key line:** `await sprintAgent.generate({ prompt: task })` — the actual delegation inside a tool handler.

### Level 3: Runtime workflow

```mermaid
sequenceDiagram
    participant App
    participant Supervisor
    participant Tool as Custom tool handler
    participant Specialist
    participant MCP
    App->>Supervisor: generate(goal)
    Supervisor->>Tool: analyseSprint(task)
    Tool->>Specialist: generate(task)
    Specialist->>MCP: Fetch tickets
    MCP-->>Specialist: Evidence
    Specialist-->>Tool: Findings
    Tool-->>Supervisor: Findings
    Supervisor-->>App: Final report or further delegation
```

The SDK manages each agent's individual loop. Application code defines the delegation relationship; the supervisor model chooses which registered tool to call.

## 4. Vercel — deterministic orchestration

Use this when all specialists must execute, regardless of what the supervisor model decides.

```typescript
async function cadenceWorkflow(sprintId: string) {
  // Step 1: Run independent specialists concurrently.
  const [sprint, risks, research] = await Promise.all([
    sprintAgent.generate({ prompt: `Analyse sprint ${sprintId}` }),
    riskAgent.generate({ prompt: `Identify risks in ${sprintId}` }),
    researchAgent.generate({ prompt: `Find context for ${sprintId}` })
  ]);

  // Step 2: Consolidate outputs using a synthesis agent.
  const report = await synthesisAgent.generate({
    prompt: JSON.stringify({
      sprint: sprint.text,
      risks: risks.text,
      research: research.text
    })
  });

  // Step 3: Return the report.
  return report.text;
}
```

`Promise.all()` provides concurrency, not durable execution. For persistence, retries and resumability, evaluate Vercel Workflow SDK and WorkflowAgent; verify package/API compatibility with the installed version.

## 5. Anthropic Claude Agent SDK — native subagents

### Level 1: Define specialist configurations

```typescript
import { query, type AgentDefinition } from '@anthropic-ai/claude-agent-sdk';

// Step 1: Register specialist definitions, not running instances.
const agents: Record<string, AgentDefinition> = {
  'sprint-agent': {
    description: 'Use for sprint progress and velocity analysis.',
    prompt: 'Analyse completed and pending tickets. Cite ticket IDs.',
    tools: ['mcp__tasket__get_tickets'],
    model: 'sonnet'
  },
  'risk-agent': {
    description: 'Use for blockers and delivery risk assessment.',
    prompt: 'Identify blockers and dependencies. Provide evidence.',
    tools: [
      'mcp__tasket__get_blocked_tickets',
      'mcp__tasket__get_dependencies'
    ],
    model: 'sonnet'
  },
  'research-agent': {
    description: 'Use for historical project research.',
    prompt: 'Retrieve relevant decisions and documents.',
    tools: ['mcp__drive__search_documents'],
    model: 'haiku'
  }
};
```

### Level 2: Initialize and execute supervisor

```typescript
// Step 2: Start the parent agent with a goal and harness configuration.
const execution = query({
  prompt: 'Assess delivery readiness for Sprint 24',
  options: {
    systemPrompt: `You are Cadence, a technical program manager.
      Delegate sprint analysis, risk assessment and research.
      Consolidate findings and cite evidence.`,
    model: 'sonnet',
    // Step 3: Register specialist definitions.
    agents,
    // Step 4: Connect application-provided MCP servers.
    mcpServers: {
      tasket: tasketMcpConfig,
      drive: driveMcpConfig
    },
    // Step 5: Enable native delegation and relevant connector tools.
    allowedTools: [
      'Agent',
      'mcp__tasket__get_tickets',
      'mcp__tasket__get_blocked_tickets',
      'mcp__tasket__get_dependencies',
      'mcp__drive__search_documents'
    ],
    maxTurns: 20
  }
});

// Step 6: Consume the SDK event stream.
for await (const message of execution) {
  if ('result' in message) console.log(message.result);
}
```

**Key lines:** `agents` registers definitions; `allowedTools: ['Agent', ...]` enables native delegation. Older SDK versions may use a different delegation tool name. Allowed tools alone are not a complete security boundary.

### Level 3: Illustrative internal tool call

```json
{
  "type": "tool_use",
  "name": "Agent",
  "input": {
    "subagent_type": "risk-agent",
    "description": "Assess sprint risk",
    "prompt": "Identify delivery risks in Sprint 24"
  }
}
```

### Level 4: Runtime workflow

```mermaid
sequenceDiagram
    participant App
    participant Parent as Supervisor
    participant SDK as Claude Agent SDK
    participant Child as Risk subagent
    participant MCP
    App->>Parent: query(goal, options)
    Parent->>SDK: Native Agent tool call
    SDK->>Child: Create specialist execution context
    Child->>MCP: Retrieve blockers
    MCP-->>Child: Evidence
    Child-->>SDK: Findings
    SDK-->>Parent: Subagent result
    Parent-->>App: Final result through stream
```

The harness handles subagent invocation, context isolation and result propagation. Unlike the Vercel example, the developer does not implement a separate delegation tool handler for every specialist.

## 6. Framework comparison

| Dimension | LangGraph | Vercel AI SDK | Claude Agent SDK |
|---|---|---|---|
| Initialization | StateGraph | ToolLoopAgent | query |
| Specialist definition | Nodes/subgraphs | Agent instances | AgentDefinition |
| Registration | addNode | tools | agents |
| Delegation | Edges/routing | Tool execute handler | Native Agent tool |
| Orchestration | Graph | Functions/tools | Parent/subagents |
| Dynamic delegation | Supported | Agents as tools | Built-in |
| Parallel execution | Parallel nodes | Promise.all or tool calls | Subagents |
| Context isolation | Configurable | Separate invocations | Built-in |
| Shared workflow state | Native graph state | Custom/workflow SDK | Application-managed |
| Durable execution | Checkpointer | Workflow SDK | Additional infrastructure for workflow durability |
| Context compaction | Additional layer | Additional layer | Built-in |
| Model choice | Model agnostic | Model agnostic | Claude-centric |

## 7. Five orchestration patterns

| Pattern | Workflow | Example |
|---|---|---|
| Sequential | A → B → C | Research → draft → review |
| Parallel | A, B, C → synthesis | Independent sprint assessments |
| Routing | Router → selected specialist | Route HR vs IT requests |
| Supervisor | Parent dynamically delegates | Cadence chooses relevant specialists |
| Evaluator–optimizer | Generate → evaluate → revise | Improve report until rubric passes or retry limit reached |

```typescript
// Illustrative orchestration pseudocode.
await agentB(await agentA()); // Sequential
await Promise.all([agentA(), agentB()]); // Parallel
await agents[route].generate({ prompt: task }); // Routing
await supervisor.generate({ prompt: goal }); // Supervisor
for (let i = 0; i < maxRetries; i++) { // Bounded evaluator loop
  const draft = await generate();
  if (await evaluate(draft)) break;
}
```

## 8. Proposed Neo harness architecture

```mermaid
flowchart TD
    R[Neo Agent Registry: Friday, Cadence, Scout] --> O[Neo orchestration interface]
    O --> V[Vercel adapter]
    O --> L[LangGraph adapter]
    O --> A[Anthropic adapter]
    V --> P[Shared platform services]
    L --> P
    A --> P
    P --> M[Memory, MCP, skills, permissions, evals, state]
```

```typescript
// Proposed framework-independent agent configuration.
interface NeoAgent {
  id: string;
  name: string;
  instructions: string;
  model: string;
  skills: string[];
  tools: string[];
}

// Proposed execution contract; adapters implement these methods.
interface NeoOrchestrator {
  execute(agentId: string, task: string): Promise<AgentResult>;
  delegate(parentAgentId: string, childAgentId: string,
    task: string): Promise<AgentResult>;
  executeParallel(agentIds: string[], task: string): Promise<AgentResult[]>;
}
```

**Why:** Neo can own agent definitions, governance and execution contracts while evaluating different runtime providers. Adapter portability is not automatic: persistence, permissions, streaming, cancellation and context semantics differ across frameworks.

## 9. Key takeaways

- LangGraph gives developers explicit execution graphs and state transitions.
- Vercel gives composable agent loops and code-based orchestration primitives.
- Anthropic gives a prebuilt harness with native delegation.
- Use deterministic orchestration when execution steps are mandatory; dynamic delegation when the work is open-ended.
- Enterprise execution requires identity propagation, least-privilege tools, audit traces, bounded retries, idempotency and approval gates for consequential writes.

## 10. References and implementation caveats

- [Vercel ToolLoopAgent](https://ai-sdk.dev/docs/reference/ai-sdk-core/tool-loop-agent)
- [Vercel Building Agents](https://ai-sdk.dev/docs/agents/building-agents)
- [Vercel WorkflowAgent](https://github.com/vercel/ai/blob/main/content/docs/03-agents/07-workflow-agent.mdx)
- [Claude Agent SDK subagents](https://code.claude.com/docs/en/agent-sdk/subagents)

These are revision notes adapted from the preceding discussion, not tested repository source code. TypeScript snippets use SDK-shaped APIs and illustrative Neo-specific dependencies. Connector initialization, credentials, state stores, failure handling and production permission enforcement are omitted. SDK versions and documentation links have not been independently revalidated for this file. The Neo adapter architecture is a proposed design, not an existing implementation.
