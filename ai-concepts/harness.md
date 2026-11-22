Source: [https://addyosmani.com/blog/agent-harness-engineering/](https://addyosmani.com/blog/agent-harness-engineering/)

- Agent = Model + Harness. If you’re not the model, you’re the harness.
- A raw model is not an agent. It becomes one once a harness gives it state, tool execution, feedback loops, and enforceable constraints.
- The model is one input into a running agent. The rest is the *harness*: the prompts, tools, context policies, hooks, sandboxes, subagents, feedback loops, and recovery paths wrapped around the model so it can actually finish something.
- A decent model with a great harness beats a great model with a bad harness.
- Claude Code, Cursor, Codex, Aider, Cline: these are all harnesses
- A harness includes:
  - System prompts, `CLAUDE.md`, `AGENTS.md`, skill files, and subagent prompts
  - Tools, skills, MCP servers, and their descriptions
  - Bundled infrastructure (filesystem, sandbox, browser)
  - Orchestration logic (subagent spawning, handoffs, model routing)
  - Hooks and middleware for deterministic execution (compaction, continuation, lint checks)
  - Observability (logs, traces, cost and latency metering)
- **Every line in a good** `AGENTS.md` **should be traceable back to a specific thing that went wrong.**
- **Example**
  - On Terminal Bench 2.0, Claude Opus 4.6 running inside Claude Code scores far lower than the same model running in a custom harness. Viv’s team moved a coding agent from Top 30 to Top 5 by changing only the harness
- Filesystem and Git: durable state
  - Once you have a filesystem, the agent gets a workspace to read data, code, and docs; a place to offload intermediate work instead of holding it in context; and a surface where multiple agents and humans can coordinate through shared files. Adding Git on top gives you versioning for free, so the agent can track progress, roll back errors, and branch experiments.

    Most of the other harness primitives end up pointing at the filesystem for something.
- Sandboxes and default tooling
  - Sandboxes give agents an isolated operating environment. Instead of executing locally, the harness connects to a sandbox to run code, inspect files, install dependencies, and verify work. You can allow-list commands, enforce network isolation, spin up new environments on demand, and tear them down when the task is done.

    A good sandbox ships with good defaults: pre-installed language runtimes and packages, Git and test CLIs, a headless browser for web interaction. Browsers, logs, screenshots, and test runners are what let the agent observe its own work and close the self-verification loop.
- Memory and search: continual learning
  - The filesystem is again the primitive. Harnesses support memory file standards like `AGENTS.md` that get injected on every start. As the agent edits that file, the harness reloads it, and knowledge from one session carries into the next. This is a crude but effective form of continual learning.

    For knowledge that didn’t exist at training time (new library versions, current docs, today’s data) web search and MCP tools like Context7 bridge the cutoff. These are useful primitives to bake into the harness rather than leaving to the user
- Context is scarce, and harnesses are largely delivery mechanisms for good context engineering
  - Three techniques show up repeatedly
  - **Compaction.** When the window gets close to full, something has to give. Letting the API error is not an option for a production harness, so the harness intelligently summarizes and offloads older context so the agent can keep working
  - **Tool-call offloading.** Large tool outputs (think 2,000-line log files) clutter context without adding much signal. The harness keeps the head and tail tokens above a threshold and offloads the full output to the filesystem, where the agent can read it on demand
  - **Skills with progressive disclosure.** Loading every tool and MCP into context at startup degrades performance before the agent takes a single action. Skills let the harness reveal instructions and tools only when the task actually calls for them.
- Planning
  - **Planning** is when the model decomposes a goal into a sequence of steps, usually into a plan file on disk. The harness supports this with prompting and reminders about how to use the plan file.
- Hook
  - A hook is a script that runs at a specific lifecycle point: before a tool call, after a file edit, before commit, on session start. They’re the right place for things the agent should never forget but often does. Run typecheck and lint and tests after every edit and surface failures. Block destructive bash (`rm -rf`, `git push --force`, `DROP TABLE`). Require approval before opening a PR or pushing to `main`. Auto-format on write so the agent doesn’t waste tokens on whitespace.
- Harness getting absorbed in the model
  - ![The model-harness training loop. A useful primitive is discovered in the harness, standardized into the product, used when training the next generation of models, and the next model improves at using that primitive. Cycle repeats.](https://addyosmani.com/assets/images/harness-training-loop.jpeg)
- Example
  - ![Claude Code architecture, annotated by layer: an input layer with the user interface, session manager, and permission gate; a knowledge layer with the skill registry, context compressor, task graph, and memory store; an integration layer with the MCP runtime and external servers; an execution layer with tool dispatch, a streaming runtime, and a prompt cache; an output layer returning verified task results; an observability layer with an event bus and background executor; and a multi-agent layer containing subagent spawning, teammate mailboxes, an FSM protocol, an autonomous board, and a worktree isolator. The master agent loop sits at the centre of the diagram, with arrows flowing in from every layer.](https://addyosmani.com/assets/images/claude-code-architecture.jpeg)

Source: [https://www.anthropic.com/research/effective-harnesses-for-long-running-agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)

## **Agent failure modes and solutions**

| **Problem**                                                                  | **Initializer Agent Behavior**                                                                                                           | **Coding Agent Behavior**                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude declares victory on the entire project too early.                     | Set up a feature list file: based on the input spec, create a structured JSON file containing a list of end-to-end feature descriptions. | Read the feature list file at the beginning of a session. Choose a single feature to start working on.                                                                                                                     |
| Claude leaves the environment in a state with bugs or undocumented progress. | Create an initial Git repository and a progress notes file.                                                                              | Start the session by reading the progress notes file and Git commit logs. Run a basic test on the development server to catch undocumented bugs. End the session by creating a Git commit and updating the progress notes. |
| Claude marks features as done prematurely.                                   | Set up a feature list file.                                                                                                              | Self-verify all features. Only mark features as **"passing"** after careful testing.                                                                                                                                       |
| Claude has to spend time figuring out how to run the app.                    | Write an `init.sh` script that can run the development server.                                                                           | Start the session by reading `init.sh`.                                                                                                                                                                                    |

- We addressed these problems using a two-part solution:
  1. Initializer agent: The very first agent session uses a specialized prompt that asks the model to set up the initial environment: an `init.sh` script, a claude-progress.txt file that keeps a log of what agents have done, and an initial git commit that shows what files were added.
  2. Coding agent: Every subsequent session asks the model to make incremental progress, then leave structured updates.[1](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents?utm_source=chatgpt.com#footnote-1)



## Glean

Decomposition of task like compliance with several requirements, each done in isolatedcontext by sub-agents and reporting to orchestrator. Programatic tool calling, Compaction preserve state keeping small and Progressive disclosure for tools & skills.