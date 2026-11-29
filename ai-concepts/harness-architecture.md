# AI Agent Harness — Architecture & Revision Notes

## 1. Mental model

An agent harness is the runtime around an LLM that manages context, repeatedly invokes the model, executes tools safely, feeds observations back and produces an outcome.

**Harness = context management + agent loop + orchestration + tool execution + state + guardrails.**

- LLM: reasoning and action selection.
- Planner: creates or revises a strategy (optional).
- Agent loop: controls repeated model and tool calls.
- Orchestrator: coordinates execution, routing and state.
- Tools: provide access to external systems and capabilities.
- Harness: encompasses these runtime responsibilities.

## 2. High-level architecture

```
                         USER
                          │
                          ▼
                ┌──────────────────┐
                │ Chat / Cowork UI │
                └────────┬─────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────────────┐
│                     AGENT HARNESS                        │
│                                                          │
│  1. REQUEST / CONTEXT BUILDER                            │
│     ├─ System instructions                               │
│     ├─ Conversation                                      │
│     ├─ User/org context                                  │
│     ├─ Files                                             │
│     └─ Relevant memory / knowledge                       │
│                         │                                │
│                         ▼                                │
│  2. AGENT LOOP / ORCHESTRATOR                            │
│       ┌───────────────┐                                  │
│       │ Understand    │                                  │
│       └──────┬────────┘                                  │
│              ▼                                           │
│       ┌───────────────┐                                  │
│       │ Plan / Decide │ ◄──── Basic Planning Tool        │
│       └──────┬────────┘                                  │
│              ▼                                           │
│       ┌───────────────┐                                  │
│       │ Select Action │                                  │
│       └──────┬────────┘                                  │
│              ▼                                           │
│       ┌───────────────┐                                  │
│       │ Execute Tool  │                                  │
│       └──────┬────────┘                                  │
│              ▼                                           │
│       ┌───────────────┐                                  │
│       │ Observe       │                                  │
│       └──────┬────────┘                                  │
│              │                                           │
│        done? ├── NO ───────────────┐                     │
│              │                     │                     │
│             YES                    └──► Plan/Decide       │
│              ▼                                           │
│       Final Response / Artifact                          │
├──────────────────────────────────────────────────────────┤
│                   EXECUTION LAYER                        │
│  Native Tools      Fabric/MCP        Runtime             │
│  ├─ Search         ├─ Gmail          ├─ Code execution   │
│  ├─ Forms          ├─ Calendar       ├─ File access      │
│  ├─ Tasket         ├─ Jira           └─ Sandbox          │
│  ├─ Studio         ├─ CRM                                │
│  └─ Drive          └─ 1000+ SaaS                        │
├──────────────────────────────────────────────────────────┤
│                 CROSS-CUTTING SYSTEMS                    │
│  Auth │ Permissions │ Limits │ Retries │ Logging         │
│  Cost │ Tracing │ Safety │ Cancellation │ Tool errors    │
└──────────────────────────────────────────────────────────┘
```

## 3. LangGraph-style workflow

The same architecture expressed as a state graph. This is a conceptual mapping, not actual LangGraph source code.

```
```mermaid
flowchart TD
    S([START]) --> C[Build context]
    C --> A[Agent / LLM: understand and decide]
    A --> R{Route decision}
    R -->|Needs plan| P[Planning tool]
    P --> U[Update shared state]
    R -->|Tool call| G[Permissions and guardrails]
    G --> T[Execute native tool / MCP / sandbox]
    T --> O[Observe tool result]
    O --> U
    U --> A
    R -->|Final response| F[Response or artifact]
    F --> E([END])
```

```

LangGraph can implement the orchestration layer using nodes, conditional edges, shared state and checkpointing. It is not the entire harness by itself.
```

## 4. Runtime workflow — weekly product update

User: “Review this week's work and prepare my weekly product update.”

```
Request → Context Builder → LLM → Planner
  ↓
Fetch completed Tasket tasks → Observation
  ↓
Fetch Calendar meetings → Observation
  ↓
Search Drive for updated documents → Observation
  ↓
LLM synthesizes information
  ↓
Studio tool creates document → Final response
```

The plan may change: if Tasket returns 43 completed tasks, the agent can filter to product initiatives, group by project and fetch details for eight relevant tasks before continuing.

## 5. Planner vs agent loop vs orchestrator

| Component    | Responsibility                                              |
| ------------ | ----------------------------------------------------------- |
| Planner      | What should I do?                                           |
| LLM          | Given the current context, what action should I select?     |
| Agent loop   | Invoke the model, route its decision and repeat until done. |
| Orchestrator | Coordinate nodes, tools, state, branching and execution.    |
| Tool runtime | Execute the action and return an observation.               |

The planner proposes a strategy; the runtime executes it. A separate planner is not mandatory, and the loop and orchestrator may be implemented together.

## 6. Illustrative pseudocode

```
# Step 1: Initialize context, tools and execution state.
state = build_context(request, user, conversation)

# Step 2: Run the agent loop within an execution budget.
for step in range(max_steps):
    # Step 3: Ask the LLM to select the next action.
    decision = model(state, tools=available_tools)

    # Step 4: Route the decision.
    if decision.type == 'TOOL_CALL':
        # Validate permissions and obtain approval if required.
        authorize(decision)
        result = execute(decision.tool, decision.args)
        # Step 5: Feed the observation back into shared state.
        state.add_tool_result(decision, result)
    elif decision.type == 'NEED_PLAN':
        state.add_plan(planner(state))
    elif decision.type == 'FINAL':
        # Step 6: Return the outcome and terminate execution.
        return decision.response

# Step 7: Stop safely if the execution budget is exhausted.
return partial_result(state)
```

## 7. Neo / Friday capability mapping

| Initiative             | Harness layer                         |
| ---------------------- | ------------------------------------- |
| AI Chat harness revamp | Overall runtime                       |
| Chat agent loop        | Core reasoning/execution loop         |
| Cowork agent loop      | Longer-running execution loop         |
| Basic planning tool    | Planning                              |
| Form tools             | Structured user input / clarification |
| Search provider        | External information retrieval        |
| File access            | Context and execution                 |
| Code execution         | Execution runtime                     |
| MCP/API via Fabric     | Tool/connectivity layer               |
| Nango/connectors       | SaaS connectivity underneath Fabric   |
| Studio xlsx/docx/pages | Artifact tools                        |
| Cost optimization      | Runtime/model routing                 |
| Caching                | Runtime/context optimization          |

## 8. Why the harness matters

Individual tools provide capabilities. The harness combines those capabilities into an agent that can adapt, execute multi-step work and deliver outcomes with appropriate controls.

**Analogy:** the harness is like the operating system of the agent; the LLM is its reasoning engine, and tools are its interfaces to the outside world.

> Scope: conceptual architecture based on the discussion, not a verified implementation of Neo or a runnable LangGraph application. The Mermaid diagram supplements the original text diagram.