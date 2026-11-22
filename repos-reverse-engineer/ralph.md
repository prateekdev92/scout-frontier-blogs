## **Why does Ralph exist? (Pre-Memory Era)**

Let's understand the problem from first principles.

AI Chat: https://chatgpt.com/g/g-p-6a53e4cdacac81918a278058bfe33d10-deepai/c/6afa0a4d-cee8-83ec-a9f7-a34ebf1a2425

| Why | Explanation |
| --- | --- |
| 1. Why do we need Ralph? | To automate large software development tasks using AI. |
| 2. Why not give the entire task to Claude? | Large tasks can exceed context limits and result in inconsistent implementation. |
| 3. Why not keep the same AI conversation running? | Context becomes crowded, and the agent may lose focus or run out of context. |
| 4. Why start fresh agents? | Each agent gets a focused task and a clean context window. |
| 5. Why maintain external memory? | Fresh agents need a reliable way to recover progress, decisions and codebase knowledge. |

Ralph is not a complex agent framework built using LangChain or LangGraph.

It is a lightweight implementation using:

- Bash – orchestration and iteration control.
- Amp / Claude Code – AI coding agent runtime.
- Markdown prompts – agent behaviour and instructions.
- JSON – task definitions and execution state.
- Text files – persistent learnings.
- Git – code versioning and progress history.
The most important architectural decision: The orchestrator is deterministic, but the actual software development work is delegated to the LLM-powered coding agent.



### **Understand the architecture in four layers**

| Layer         | Component            | Responsibility                                     |
| ------------- | -------------------- | -------------------------------------------------- |
| Planning      | PRD and Ralph skills | Convert feature requirements into executable tasks |
| Orchestration | `ralph.sh`           | Manage execution lifecycle and iterations          |
| Intelligence  | Amp / Claude Code    | Understand and modify the codebase                 |
| Persistence   | JSON + text + Git    | Preserve task status, learnings and code changes   |

**Key distinction:** `ralph.sh` does not contain the intelligence to develop software. It delegates that responsibility to Amp or Claude Code.

## **2. Repository file map – What to inspect and why**

| File                    | Importance  | What to understand                       |
| ----------------------- | ----------- | ---------------------------------------- |
| `ralph.sh`              | Critical  | Actual orchestration implementation      |
| `prompt.md`             | Critical  | Instructions given to Amp                |
| `CLAUDE.md`             | Critical  | Instructions given to Claude Code        |
| `prd.json.example`      | Critical  | Task schema and execution state          |
| `progress.txt`          | Important | Persistent execution learnings           |
| `AGENTS.md`             | Important | Reusable project instructions            |
| `skills/prd/SKILL.md`   | Important | PRD generation workflow                  |
| `skills/ralph/SKILL.md` | Important | PRD-to-JSON conversion                   |
| `flowchart/src/App.tsx` | Optional    | Interactive visualization implementation |

# PART A — SYSTEM ARCHITECTURE

## 1. High-Level Architecture

```text
PRODUCT / DEVELOPER
       |
       | Feature request and requirements
       v
SKILLS LAYER
       |
       | PRD Skill → Ralph Skill
       |
       | Idea → PRD → Executable JSON stories
       v
TASK & STATE LAYER
       |
       |-- prd.json
       |      Backlog and status
       |
       |-- progress.txt
       |      Execution learnings
       |
       |-- AGENTS.md
       |      Reusable knowledge
       |
       |-- Git
              Code history
       |
       v
RALPH ORCHESTRATOR
       |
       | ralph.sh – Bash loop
       |
       | Select tool → Invoke → Capture output
       | → Check completion
       |
       v
CODING AGENT CLI
       |
       |-- Amp CLI
       |
       |-- Claude Code CLI
       |
       v
CODING AGENT EXECUTION
       |
       | Inspect repository
       | → Select story
       | → Plan
       | → Edit
       | → Run tests
       | → Update state
       |
       v
PROJECT REPOSITORY
       |
       | Source code + tests + migrations
       | + Git commits
       |
       v
NEXT ITERATION
       |
       | Starts with fresh AI context
       | Reconstructs context from persisted files
       |
       └──────────────→ Repeat until complete
```