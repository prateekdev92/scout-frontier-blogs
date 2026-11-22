# Cline Repository — Revision Notes
## Agent Runtime (`agent-runtime.ts`) + Shared Contracts (`sdk/packages/shared`)

**Purpose:** Understand how an AI agent is constructed, how it interacts with an LLM, how it executes tools, and how the runtime manages the complete lifecycle.

---

# 1. Mental Model — What is Cline?

Cline is an agent execution system, not merely an LLM chat interface.

An agent:
1. Receives a user request.
2. Sends the request and context to an LLM.
3. Receives the model's response.
4. Determines whether a tool needs to be executed.
5. Executes the requested tool.
6. Adds the tool result to conversation history.
7. Calls the LLM again.
8. Repeats until the task is completed or execution stops.

**Core mental model:**

`AgentRuntime = Orchestrator`

`AgentModel = LLM abstraction`

`AgentTool = Executable capability`

`AgentMessage = Conversation record`

`AgentRuntimeEvent = Execution lifecycle notification`

## High-level architecture

```text
Application / Host
       |
       v
  AgentRuntime
       |
       |---- State management
       |---- Agent execution loop
       |---- Tool registry
       |---- Lifecycle hooks
       |---- Cancellation / recovery
       |
       +------------------+
       |                  |
       v                  v
   AgentModel          AgentTool
       |                  |
       v                  v
      LLM             Tool execution
       |                  |
       +--------+---------+
                |
                v
         Updated conversation
                |
                v
          AgentRuntime
                |
                v
         Application UI
```

# 2. The Five Important Shared Contracts

**Location:** `sdk/packages/shared/src/agent.ts`

These contracts establish how the runtime, model adapter, tools and host application communicate.

## 2.1 AgentMessage

**Purpose:** Represents a structured conversation message.

It is more than a simple string.

Important fields:

| Field | Purpose |
|---|---|
| `id` | Unique message identifier |
| `role` | user, assistant or tool |
| `content` | Array of structured content parts |
| `createdAt` | Message timestamp |
| `metadata` | Additional contextual information |
| `modelInfo` | Model/provider information |
| `metrics` | Token usage and cost information |

Content can include:
- Text
- Reasoning
- Images
- Files
- Media
- Tool calls
- Tool results

**Remember:** AgentMessage is both conversation history and an execution record.

Example:

```typescript
// STEP 1: Create an assistant message.
const message = {
    id: "msg_001",
    role: "assistant",
    createdAt: Date.now(),

    // STEP 2: Store structured content.
    content: [
        {
            type: "text",
            text: "I will inspect the project."
        },

        // STEP 3: Record the requested tool call.
        {
            type: "tool-call",
            toolCallId: "call_001",
            toolName: "shell",
            input: { command: "ls -la" }
        }
    ]
};
```

## 2.2 AgentModelRequest

**Purpose:** Defines what the runtime sends to the LLM adapter.

Important fields:

| Field | Purpose |
|---|---|
| `systemPrompt` | Model instructions |
| `messages` | Conversation history |
| `tools` | Available tool definitions |
| `modelTools` | Provider-managed tools |
| `signal` | Cancellation support |
| `options` | Model-specific configuration |

**Remember:** This is the request DTO between AgentRuntime and AgentModel.

Important distinction:

The model receives tool definitions, not the executable JavaScript implementation.

## 2.3 AgentModelEvent

**Purpose:** Defines the events returned by the model adapter.

It is a discriminated union of streamed events.

Important event types:

| Event | Meaning |
|---|---|
| `text-delta` | Text chunk received |
| `reasoning-delta` | Reasoning chunk received |
| `media` | Generated media received |
| `tool-call-delta` | Tool call or arguments being streamed |
| `tool-result` | Provider-managed tool result |
| `usage` | Token usage information |
| `finish` | Model stream finished |

Important finish reasons:

| Finish reason | Meaning |
|---|---|
| `stop` | Model completed response |
| `tool-calls` | Model requested tool execution |
| `max-tokens` | Output token limit reached |
| `content-filter` | Content was filtered |
| `aborted` | Request interrupted |
| `error` | Model request failed |
| `unknown` | Unknown finish reason |

**Remember:** The model can stream a response in multiple chunks. The runtime must assemble the chunks before processing a complete tool call.

## 2.4 AgentTool

**Purpose:** Represents an executable capability available to the agent.

Two important concepts:

### AgentToolDefinition

Describes the tool to the model.

- `name`
- `description`
- `inputSchema`
- Optional result policy
- Optional lifecycle configuration

### AgentTool

Extends the definition with execution behaviour.

Important properties:

| Property | Purpose |
|---|---|
| `execute` | Actual tool implementation |
| `policyDependencies` | Tools this tool depends on for policy enforcement |
| `successContext` | Context injected after successful execution |
| `executionMode` | Sequential or parallel |
| `timeoutMs` | Execution timeout |
| `retryable` | Whether execution can be retried |
| `maxRetries` | Retry limit |

**Most important distinction:**

- AgentToolDefinition = What the model can see.
- AgentTool = What the runtime can execute.

Example:

```typescript
const shellTool = {
    // STEP 1: Define the capability.
    name: "shell",
    description: "Execute a shell command",

    // STEP 2: Define accepted input.
    inputSchema: {
        type: "object",
        properties: {
            command: { type: "string" }
        },
        required: ["command"]
    },

    // STEP 3: Define actual execution.
    async execute(input, context) {
        // STEP 4: Receive model-generated arguments.
        const command = input.command;

        // STEP 5: Execute the real operation.
        // Production implementation must enforce security policies.
        return `Executed: ${command}`;
    }
};
```

## 2.5 AgentRuntimeEvent

**Purpose:** Defines what the runtime communicates to the host application.

Important events:

| Event | Meaning |
|---|---|
| `run-started` | Agent run started |
| `message-added` | Message added to history |
| `turn-started` | Model iteration started |
| `assistant-text-delta` | Assistant text streamed |
| `tool-started` | Tool execution started |
| `tool-finished` | Tool execution completed |
| `run-finished` | Run completed |
| `run-failed` | Run failed |

The complete union also includes other events such as reasoning, media, progress and usage updates.

### AgentModelEvent vs AgentRuntimeEvent

| AgentModelEvent | AgentRuntimeEvent |
|---|---|
| Model/provider perspective | Agent execution perspective |
| Text chunk received | Assistant text is visible |
| Tool-call arguments received | Tool execution started |
| Model stream finished | Agent run finished |
| Provider usage received | Runtime usage updated |

**Remember:** The model adapter knows about LLM streaming. The runtime knows about agent lifecycle.

---

# 3. AgentRuntime — What Does It Own?

**Location:** `sdk/packages/agents/src/agent-runtime.ts`

AgentRuntime is the central orchestrator.

Important internal members:

| Member | Responsibility |
|---|---|
| `config` | Model, tools, hooks and execution settings |
| `listeners` | External event subscribers |
| `tools` | Registry of executable tools |
| `hooks` | Lifecycle extension points |
| `state` | Current agent execution state |
| `abortController` | Cancels the current run |
| `modelSteerController` | Interrupts/steers a model request |

The runtime owns the execution state instead of allowing the UI or model adapter to independently manage it.

# 4. Initialization Workflow

The constructor creates the runtime and resolves its configuration.

It does not necessarily initialize plugins and tools immediately.

The initialization workflow is:

```text
new AgentRuntime(config)
        |
        v
Resolve runtime configuration
        |
        v
Apply defaults
        |
        v
Create agent identity
        |
        v
Restore initial messages
        |
        v
Runtime object created
        |
        v
ensureInitialized()
        |
        v
Register hooks
        |
        v
Register configured tools
        |
        v
Initialize plugins
        |
        v
Register plugin tools and hooks
```

### Important concept: Lazy initialization

`ensureInitialized()` ensures initialization happens once.

The runtime:
1. Registers configured hooks.
2. Registers configured tools.
3. Initializes plugins.
4. Registers tools contributed by plugins.
5. Registers hooks contributed by plugins.

**Why is this useful?**

Plugins can add capabilities without requiring the core agent loop to know about individual integrations.

# 5. Entry Points — run() and continue()

Both methods delegate to the internal `execute()` function.

```typescript
// STEP 1: Start execution with the supplied input.
async run(input) {
    return this.execute(input);
}

// STEP 2: Continue using the existing conversation.
async continue(input?) {
    return this.execute(input);
}
```

| Method | Purpose |
|---|---|
| `run()` | Typically starts a task |
| `continue()` | Typically resumes an existing conversation |
| `execute()` | Shared execution engine |

The runtime creates a new run ID and resets run-level counters while retaining conversation history.

# 6. The Agent Execution Loop

**Most important function:** `execute()`

The execution flow has five major stages.

## Stage 1 — Prepare a run

1. Initialize tools and plugins.
2. Check that another run is not already active.
3. Create an AbortController.
4. Generate a run ID.
5. Reset run-level state.
6. Execute `beforeRun` hooks.
7. Emit `run-started`.
8. Normalize and append incoming user messages.
9. Emit `message-added`.

## Stage 2 — Enter the iteration loop

The runtime repeats the model interaction until the task completes or an execution limit is reached.

```typescript
// STEP 1: Continue until maxIterations is reached.
while (iteration < maxIterations) {

    // STEP 2: Check cancellation.
    throwIfAborted();

    // STEP 3: Increment model iteration.
    iteration++;

    // STEP 4: Notify application.
    emit("turn-started");

    // STEP 5: Generate assistant response.
    const response = await generateAssistantMessage();

    // STEP 6: Extract tool calls.
    const toolCalls = extractToolCalls(response);

    // STEP 7: If no tool calls, evaluate completion.
    if (toolCalls.length === 0) {
        // Check completion conditions.
        break;
    }

    // STEP 8: Execute requested tools.
    const results = await executeToolCalls(toolCalls);

    // STEP 9: Append tool results to history.
    messages.push(...results);

    // STEP 10: Next iteration calls the model again.
}
```

The actual implementation includes additional recovery, interruption and completion-policy logic.

## Stage 3 — Prepare the model request

**Function:** `prepareModelRequest()`

The runtime constructs an `AgentModelRequest` containing:

1. System prompt.
2. Conversation history.
3. Tool definitions.
4. Provider-managed tools.
5. Abort signal.
6. Model options.

Important transformation:

```text
AgentTool (executable)
       |
       v
Extract name, description and inputSchema
       |
       v
AgentToolDefinition
       |
       v
AgentModelRequest
       |
       v
LLM adapter
```

The runtime also supports model preparation hooks and context preparation/compaction.

## Stage 4 — Stream the model response

**Function:** `streamPreparedRequest()`

The runtime consumes the model stream using `for await`.

```typescript
// STEP 1: Request a stream from the model.
const stream = model.stream(request);

// STEP 2: Consume events as they arrive.
for await (const event of stream) {

    // STEP 3: Process text chunks.
    if (event.type === "text-delta") {
        accumulatedText += event.text;
        emit("assistant-text-delta");
    }

    // STEP 4: Process reasoning chunks.
    if (event.type === "reasoning-delta") {
        accumulatedReasoning += event.text;
    }

    // STEP 5: Assemble tool-call chunks.
    if (event.type === "tool-call-delta") {
        assembleToolCall(event);
    }

    // STEP 6: Process usage and finish information.
    if (event.type === "usage" ||
        event.type === "finish") {
        updateExecutionState(event);
    }
}
```

The actual implementation also handles media, provider-managed tool results, invalid tool calls and other metadata.

## Stage 5 — Execute tools

**Function:** `executeToolCalls()`

The runtime:
1. Resolves requested tool names.
2. Prepares tool execution.
3. Applies execution policies and hooks.
4. Executes tools sequentially or in parallel.
5. Collects results.
6. Returns tool-result messages.

Important helper functions:

| Function | Responsibility |
|---|---|
| `prepareToolExecution()` | Resolves and prepares a tool call |
| `executePreparedTool()` | Performs the actual execution |

### Tool execution lifecycle

```text
Model requests tool
       |
       v
Resolve tool by name
       |
       v
Validate / prepare arguments
       |
       v
Apply hooks and policies
       |
       v
Emit tool-started
       |
       v
Execute tool.execute(input, context)
       |
       v
Collect output or error
       |
       v
Run afterTool hooks
       |
       v
Create tool-result AgentMessage
       |
       v
Emit tool-finished
       |
       v
Return result to agent loop
```

### Sequential vs Parallel execution

| Sequential | Parallel |
|---|---|
| One tool executes at a time | Adjacent parallel tools execute concurrently |
| Preserves ordering | Improves throughput |
| Useful for dependent operations | Useful for independent operations |

In the described implementation, adjacent parallel calls form a concurrent group, while sequential calls create ordering boundaries.

---

# 7. Important Technical Concepts

## 7.1 AsyncIterable

`AgentModel.stream()` returns an `AsyncIterable<AgentModelEvent>` or a promise of one.

This enables streaming:

```typescript
// STEP 1: Request a model event stream.
const stream = await model.stream(request);

// STEP 2: Process each event as it arrives.
for await (const event of stream) {
    // STEP 3: Update the runtime incrementally.
    processEvent(event);
}
```

**Why?** The application does not have to wait for the entire model response before receiving updates.

## 7.2 AbortController

Used to cancel an active run or model request.

The runtime passes an `AbortSignal` into the model request and tool execution context.

## 7.3 Hooks

Hooks provide extension points at different stages of execution.

Examples:
- `beforeRun`
- `afterRun`
- `beforeModel`
- `afterModel`
- `beforeTool`
- `afterTool`
- `onEvent`

Hooks can participate in execution and influence it.

## 7.4 Events

Events communicate what happened.

Hooks allow extensions to participate in or influence execution.

**Events = notification. Hooks = extension/intervention.**

## 7.5 Recovery

The runtime has recovery mechanisms for:
- Provider errors and retries.
- Context overflow and compaction.
- Output-token recovery.
- Cancellation and interruption.
- Completion handling.

These mechanisms help turn a basic agent loop into a production-oriented runtime.

---

# 8. Complete End-to-End Flow

Memorize this sequence:

```text
USER INPUT
    |
    v
AgentRuntime.run()
    |
    v
ensureInitialized()
    |
    v
execute()
    |
    v
Append user message
    |
    v
prepareModelRequest()
    |
    v
AgentModel.stream()
    |
    v
AgentModelEvent stream
    |
    v
streamPreparedRequest()
    |
    v
Assemble assistant message
    |
    v
Tool call requested?
    |
    +---- NO ----> Evaluate completion
    |                    |
    |                    v
    |              run-finished
    |
    +---- YES ---> prepareToolExecution()
                         |
                         v
                   executePreparedTool()
                         |
                         v
                    Tool execution
                         |
                         v
                  Tool-result message
                         |
                         v
                  Update conversation
                         |
                         v
                   Call model again
```

---

# 9. Neo / Friday Application

Example user request:

"Review overdue engineering tasks across my teams, identify blockers and create a weekly report in Studio."

| Cline concept | Neo / Friday equivalent |
|---|---|
| AgentRuntime | Friday agent orchestrator |
| AgentMessage | Friday conversation and execution history |
| AgentModelRequest | Prompt + Tasket context + available capabilities |
| AgentModel | OpenAI / Anthropic / other LLM adapter |
| AgentModelEvent | Streamed model output |
| AgentTool | Tasket, Studio, Drive and SaaS actions |
| AgentRuntimeEvent | Friday UI execution progress |

### Example execution

1. User submits request in Friday.
2. Runtime prepares a model request.
3. Model requests `tasket.search_tasks`.
4. Runtime executes the Tasket tool.
5. Task results are returned to the model.
6. Model identifies blockers.
7. Model requests `studio.create_document`.
8. Runtime executes the Studio tool.
9. Runtime emits completion event.
10. Friday displays the report link and summary.

**Enterprise architecture consideration:** The runtime's policies do not replace authorization in Tasket, Studio or connected systems. The underlying services must independently enforce user permissions.

---

# 10. Five Whys — Why Is the Architecture Designed This Way?

| Why | Answer |
|---|---|
| Why AgentRuntime? | To coordinate multiple LLM and tool interactions. |
| Why separate AgentModel? | To support different LLM providers through one contract. |
| Why separate tool definitions and implementations? | The model needs to discover capabilities, but execution stays under runtime control. |
| Why separate model and runtime events? | Provider streaming and agent lifecycle are different concerns. |
| Why shared contracts? | To allow independent packages and applications to communicate consistently. |

---

# 11. Quick Revision — Interview / Discussion Questions

**Q1. What is AgentRuntime?**

The central orchestrator that manages agent state, model requests, tool execution, lifecycle hooks and completion.

**Q2. What is the difference between AgentModel and AgentModelRequest?**

AgentModel defines the model adapter interface. AgentModelRequest defines the data sent to that adapter.

**Q3. What is the difference between AgentModelEvent and AgentRuntimeEvent?**

AgentModelEvent represents provider/model streaming events. AgentRuntimeEvent represents application-level agent lifecycle events.

**Q4. Why is AgentToolDefinition separate from AgentTool?**

The model needs tool metadata and an input schema. The runtime needs the actual executable function and execution policies.

**Q5. Why does the agent call the model multiple times?**

Because tool results must be returned to the model so it can decide the next action or produce a final response.

**Q6. What is the role of `prepareModelRequest()`?**

It constructs the model input from system instructions, conversation history, tool definitions and model configuration.

**Q7. What is the role of `streamPreparedRequest()`?**

It consumes the streamed model events, assembles response content and tool calls, and updates runtime state.

**Q8. What is the role of `executeToolCalls()`?**

It prepares and executes the tools requested by the model and collects their results.

**Q9. What is the difference between events and hooks?**

Events notify consumers about execution. Hooks provide extension points to influence execution.

**Q10. What happens when the model requests a tool?**

The runtime resolves the tool, prepares execution, applies policies, invokes its `execute()` method, records the result and calls the model again.

---

# 12. What to Study Next

Recommended learning sequence:

| Priority | Area | Learning objective |
|---|---|---|
| 1 | `agent-runtime.ts` | Understand the complete execution loop |
| 2 | `sdk/packages/shared` | Understand contracts and relationships |
| 3 | `sdk/packages/llms` | Understand provider adapters and streaming |
| 4 | `sdk/packages/core` | Understand integration into the application |
| 5 | Tool implementations | Understand how real capabilities are built |
| 6 | `evals` | Understand how agent reliability is tested |

**Next deep dive:** Trace one actual shell tool call through `prepareModelRequest()`, `streamPreparedRequest()`, `prepareToolExecution()` and `executePreparedTool()`.

---

## Final Mental Model

If you remember only one thing:

**The LLM decides what should happen next. The AgentRuntime controls how it happens. The tools perform the actual actions. The shared contracts make all these components communicate consistently.**