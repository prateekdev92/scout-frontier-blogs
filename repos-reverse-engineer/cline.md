Source: [https://chatgpt.com/g/g-p-6a53e4cdacac81918a278058bfe33d10-deepai/c/6afa1a11-ec68-83e8-8e20-121ad68a5b1e](https://chatgpt.com/g/g-p-6a53e4cdacac81918a278058bfe33d10-deepai/c/6afa1a11-ec68-83e8-8e20-121ad68a5b1e)

| **Chatbot** | **Cline** |
| --- | --- |
| Generates code | Edits actual files |
| Suggests commands | Executes terminal commands |
| Explains errors | Investigates and fixes errors |
| Waits for another prompt | Can continue autonomously |
| Produces an answer | Produces a working change |

———

**1. User Interface**

VS Code / Webview / CLI

User gives instructions, sees progress and approves actions.

**2. Agent Controller / Task Engine**

Task lifecycle, state, orchestration, planning and execution loop

**3. LLM / Reasoning Layer**

Claude, OpenAI, Gemini, etc.

Understands instructions and decides which tool to invoke.

**4. Tool Execution Layer**

Read files, write files, terminal, browser, MCP

Performs actual operations.

**5. Environment / External Systems**

Filesystem, terminal, browser, APIs, MCP-connected services

Where actual work happens.

—————

User prompt

|

v

Understand task

|

v

LLM decides next action

|

v

Tool call

|

v

Execute tool

|

v

Observe result

|

v

Send result back to LLM

|

v

LLM decides what to do next

|

+------> More tools

|

v

Final response

——

| **Layer** | **Responsibility** | **Example in Neo** |
| --- | --- | --- |
| LLM | Decide what to do | Identify need for overdue task search |
| Agent runtime | Orchestrate decisions | Manage the execution loop |
| Tool registry | Make capabilities discoverable | search_tasks |
| Tool executor | Execute operation | Call Tasket API |
| MCP/Fabric | Standardize external connectivity | Jira MCP server |
| Business application | Enforce actual business operations and access | Tasket backend |
| UI | Display progress and outcomes | Friday chat |
| Eval system | Measure correctness and reliability | Did the report contain the right tasks? |

An important architectural insight:

**MCP is not the agent runtime. A tool is not an agent. An LLM is not an agent runtime.**

——

Agent loop

// 3. If no tool is requested, task is complete

if (!response.toolCalls?.length) {

return response.text;

}

- 

———

**Agent runtime (sdk/packages/agents)**

Why do we need an agent runtime?

We need orchestration, planning, execution, feedback loops, retries, state and permission management.

This is arguably the most important package to study.

It manages:

- Model requests.
- Agent messages.
- Tool calls.
- Tool execution.
- Tool policies.
- Approval decisions.
- Runtime events.
- Retries.
- Context-window overflow recovery.
- Hooks around model and tool execution.

——

There is a subtle but important distinction here:

- The LLM decides which tool to call.
- The runtime validates and orchestrates the call.
- The tool implementation performs the operation.
- The result goes back to the LLM.

———

Tool Calling

**LLM**

"I need to inspect the user controller"

**Tool call**

read_file(path)

**Tool executor**

Validates arguments, permissions and executes operation.

**Tool result**

Returns the contents of UserController.ts.

**LLM receives result**

Decides what to do next.

——

- context
- A critical distinction: context management is not the same thing as long-term memory.
- A system may retrieve information from a database or external application every time without permanently remembering it.

——

**What is context compaction?**

Suppose an agent has completed 100 interactions.

The entire history may exceed the model's context window.

You cannot keep sending everything forever.

Instead, the system can:

1. Identify older conversation history.
2. Summarize or compact relevant information.
3. Retain important decisions and state.
4. Continue with a smaller context.

———

Instead of asking one agent to do everything, divide the work among specialized agents.

Breaks down work and coordinates results.

**Agent A**

Authentication review

**Agent B**

Database security review

**Agent C**

API security review

**Agent D**

Dependency review

**Parent Agent**

Consolidates findings and generates the final report.

——

"Prepare a quarterly business review for the engineering organization."

You could have:

- Agent 1: Retrieve project delivery metrics from Tasket.
- Agent 2: Retrieve incidents and reliability metrics.
- Agent 3: Retrieve engineering hiring metrics.
- Agent 4: Retrieve relevant strategic documents from Drive.
- Coordinator: Combine everything into a Studio report.

——

Two metrics help us understand reliability.

- pass@k: Probability of getting at least one successful result across k attempts.
- pass^k: Probability that all k attempts succeed.

For example, if each run independently has a 70% success probability:

\[
pass@3 = 1-(1-0.7)^3 = 97.3\%
\]

\[
pass^3 = 0.7^3 = 34.3\%
\]

This is an important product insight.

A system may eventually complete a task if you keep retrying, but that does not mean it is reliable enough for enterprise use.

For Neo, you should measure:

- Task completion rate.
- First-attempt success.
- Tool-call success rate.
- Correctness of the final output.
- Human intervention rate.
- Cost per completed task.
- Time to completion.

———

**AgentRuntime**

**Application initialization**

**CLI Application**

Creates new Agent(config).

**AgentRuntime constructor**

Stores model configuration, tools, settings and initial state.

**Agent object ready**

Waiting for application input. No model execution yet.

——

**Agent Runtime — Component map**

**1. Caller / Application**

run() / continue() / abort()

Supplies the user's instruction and controls the runtime.

**2. AgentRuntime**

execute() — main orchestration controller

Manages the complete task lifecycle.

**3A. State Manager**

Messages, iteration, run status, usage, pending tool calls.

**3B. Hook Manager**

beforeRun, beforeModel, beforeTool, afterTool, afterRun.

**3C. Request Manager**

Prepare requests, context, tool schemas and model options.

**3D. Recovery Manager**

Provider retries, context recovery, output-limit recovery.

**4. Model Execution**

generateAssistantMessage() → prepareModelRequest() → streamPreparedRequest()

Calls the LLM and receives streaming events.

**5. Tool Execution Engine**

executeToolCalls() → prepareToolExecution() → executePreparedTool()

Validates, authorizes and executes operations.

**6. External World**

Filesystem · Terminal · Browser · MCP · APIs · Custom tools

**Events**

Progress, messages, tool updates and lifecycle notifications.

**Final result**

Completed / failed / aborted, output and usage.

——

**Actual Agent Runtime lifecycle**

1. **Initialize**

ensureInitialized()
Register tools, initialize plugins and register hooks.
2. **Start run**
Create run ID, reset state, initialize cancellation controller.
3. **Before-run hooks**
Load additional context and apply any stop controls.
4. **Add user message**
Normalize the input and append it to conversation history.
5. **Start iteration**
Increment iteration and emit turn-started.
6. **Call LLM**
Prepare request, apply hooks and stream model response.
7. **Interpret model response**
Is it a tool call, final answer, interruption or failure?
8. **Execute tools**
Prepare, authorize and execute tool calls.
9. **Append tool results**
Add results to conversation history.
10. **Repeat**
Send updated context to LLM for the next decision.
11. **Complete**
When the model finishes without another tool call and no completion requirement remains, return the result.

——

**Component 1: AgentRuntime — The central controller**

Find this in the code:

export class AgentRuntime

This is the central class.

It owns:

- Model configuration.
- Registered tools.
- Conversation messages.
- Runtime state.
- Hooks.
- Event subscribers.
- Cancellation controllers.
- Retry and recovery counters.

It exposes three important public operations:

async run(input)

async continue(input?)

abort(reason?)

**What do these mean?**

| **Method** | **Meaning** |
| --- | --- |
| run() | Start executing a task |
| continue() | Continue execution using existing conversation state, optionally with new input |
| abort() | Stop the current run |

An important observation: continue() does not create a new agent. It calls the same internal execution mechanism using the existing state.

——

**Component 2: State Manager — The agent's working memory**

Look at the state object inside AgentRuntime.

Simplified:

state = {

agentId: "",

runId: undefined,

status: "idle",

iteration: 0,

messages: [],

pendingToolCalls: [],

usage: {

inputTokens: 0,

outputTokens: 0

},

lastError: undefined

}

Let's understand the important fields.

| **Field** | **What it stores** | **Why it matters** |
| --- | --- | --- |
| agentId | Agent identity | Identifies the agent |
| runId | Current execution identity | Distinguishes task runs |
| status | idle/running/completed/failed/aborted | Tracks lifecycle |
| iteration | Current model-turn count | Prevents infinite loops |
| messages | Conversation history | Gives context to LLM |
| pendingToolCalls | Tool calls awaiting execution | Tracks outstanding operations |
| usage | Token and cost information | Usage accounting |
| lastError | Latest failure | Recovery and diagnostics |

**The most important field: messages**

Imagine the following conversation:

User:

Find overdue tasks.

Assistant:

I will search the project.

Assistant:

Call search_tasks(project=Apollo)

Tool:

Found 12 tasks.

Assistant:

5 tasks are overdue.

This conversation becomes the working context for the next LLM request.

Why?

Because the LLM needs to know what it has already done.

———

**What goes into an LLM request?**

**System prompt**

Instructions about how the agent should behave.

**Conversation messages**

User instructions, previous assistant responses and tool results.

**Tool definitions**

Available operations, descriptions and input schemas.

**Model options**

Model-specific settings, metadata and request configuration.

**Cancellation signal**

Lets the model request be interrupted.

The actual request is conceptually:

const request = {

systemPrompt: config.systemPrompt,

messages: state.messages,

tools: registeredTools.map(tool => ({

name: tool.name,

description: tool.description,

inputSchema: tool.inputSchema

})),

options: config.modelOptions,

signal: abortController.signal

};

**Why are tool definitions included in the model request?**

This is a critical concept.

The model cannot call a tool it doesn't know exists.

——

——

**Application subscribes to events**

The same example registers an event listener:

agent.subscribe((event) => {

switch (event.type) {

case "assistant-text-delta":

process.stdout.write(event.text);

break;

case "tool-started":

console.log("Tool started");

break;

case "tool-finished":

console.log("Tool completed");

break;

}

});

Why does it do this?

Because execution is asynchronous.

The application wants to know what the agent is doing while it is working.

**Why are tool definitions included in the model request?**

This is a critical concept.

The model cannot call a tool it doesn't know exists.

——

**Component 4: Model Execution — Calling the LLM and receiving its decision**

generateAssistantMessage()

|

v

prepareModelRequest() -

- System prompt
- Conversation history.
- Tool schemas.
- Model options
- Hooks.
- Context preparation.

|

v

streamPreparedRequest()

———

**Component 5: Tool Execution Engine — Turning decisions into actions**

This is the second most important component after the main execution loop.

The key functions are:

executeToolCalls()

|

v

prepareToolExecution()

|

v

requestToolApproval()  [when required]

|

v

executePreparedTool()

|

v

tool-result

This is a particularly important function from an enterprise product perspective.

Before executing a tool, the runtime prepares and checks the operation.

It does several things:

1. Finds the registered tool by name
2. Parses/normalizes input against its schema.
3. Runs beforeTool hooks.
4. Applies tool-specific policy.
5. Checks whether approval is required
6. Decides whether the tool can execute or must be skipped.

—

**Events vs hooks: The mental distinction**

**Events**

**What?**

What happened?

Observability and UI updates.

**Hooks**

**Before / After**

Can I influence execution?

Extension and control points.

Example:

- tool-started event: "The tool has started."
- beforeTool hook: "Check whether this tool should be allowed to run."

——

def run_agent(user_request):

state = initialize_run(user_request)

try:

initialize_tools_and_plugins()

run_before_hooks(state)

emit("run_started")

while state.iteration < MAX_ITERATIONS:

check_cancellation()

state.iteration += 1

emit("turn_started")

# STEP 1: Prepare model request

request = prepare_model_request(

system_prompt=SYSTEM_PROMPT,

messages=state.messages,

tools=registered_tools,

model_options=MODEL_OPTIONS

)

# STEP 2: Ask LLM

response = call_model_with_recovery(request)

state.messages.append(response)

# STEP 3: Determine next action

if response.is_final:

if completion_requirements_not_met():

inject_completion_reminder()

continue

state.status = "completed"

run_after_hooks(state)

emit("run_finished")

return build_result(state)

# STEP 4: Execute requested tools

tool_results = []

for tool_call in response.tool_calls:

# Validate tool

tool = find_registered_tool(tool_call)

validate_input(tool, tool_call.input)

# Run hooks and policies

apply_before_tool_hooks(tool_call)

check_tool_enabled(tool)

# Request approval if necessary

if requires_approval(tool):

approval = request_user_approval(tool_call)

if not approval:

tool_results.append(

error_result("Approval rejected")

)

continue

# Execute

result = execute_tool(tool_call)

# Post-execution hooks

result = apply_after_tool_hooks(result)

tool_results.append(result)

# STEP 5: Update conversation

state.messages.extend(tool_results)

emit("turn_finished")

raise MaxIterationsExceeded()

except CancellationError:

state.status = "aborted"

emit("run_finished")

return build_result(state)

except Exception as error:

state.status = "failed"

emit("run_failed")

return build_error_result(state, error)

——

Suppose your agent has a very long conversation.

The LLM provider returns:

Context window exceeded.

The runtime cannot solve this by simply repeating the same request.

It needs to reduce the context.

The source uses prepareTurn to invoke the configured preparation/compaction pipeline.

—

**notifyPendingUserMessage()**

This is more interesting.

It interrupts only the current model request, not the entire agent run.

Imagine:

User asks:

"Find all overdue tasks."

While the model is processing, the user sends:

"Actually, only look at the engineering team."

The runtime can interrupt the model request and continue with the updated conversation rather than destroying the entire agent session.

This is called steering.

——