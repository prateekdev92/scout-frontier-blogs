# Ralph Repository – Revision Notes

**Topics:** AI Agents · Agent Harness · Autonomous Coding · Architecture · Product Management

## 1. What is Ralph?

Ralph is an autonomous AI coding loop that repeatedly invokes Amp or Claude Code, giving each iteration a fresh context window, to complete a prioritised list of software development tasks.

**Core formula:**

RALPH = Loop + Fresh Context + Persistent State

## 2. Core concepts

| Term | Meaning |
|---|---|
| LLM | Model providing reasoning and language intelligence |
| AI Agent | LLM combined with tools and ability to execute tasks |
| Agent Harness | System controlling agent execution, context, tools and lifecycle |
| Ralph | Lightweight autonomous coding harness |
| Iteration | One fresh AI execution to complete a user story |
| PRD | Product Requirements Document |
| prd.json | Structured execution backlog |
| Acceptance Criteria | Conditions defining completion |
| Persistent Memory | Information stored outside the LLM context |
| Feedback Loop | Test and execution outcomes guiding subsequent actions |

**Mental model:**
- LLM = Brain
- Agent = Engineer
- Harness = Engineering manager
- PRD = Backlog
- Git = Code history
- Progress file = Engineering knowledge
- Iteration = One execution cycle

## 3. Why does Ralph exist? – 5 Whys

1. Why? To automate software development using AI.
2. Why not give the entire task to an LLM? Large tasks can overwhelm context and produce inconsistent results.
3. Why not use one continuous AI conversation? Context becomes crowded and execution can lose focus.
4. Why fresh instances? Each instance receives clean context and one focused task.
5. Why external memory? New instances need to recover previous decisions, progress and learnings.

**Key takeaway:** The software project has a lifecycle independent of an individual AI conversation.

## 4. Repository architecture

| File / Folder | Responsibility |
|---|---|
| ralph.sh | Main Bash orchestration loop |
| prompt.md | Instructions for Amp |
| CLAUDE.md | Instructions for Claude Code |
| prd.json | Executable user-story backlog |
| prd.json.example | Example backlog |
| progress.txt | Execution history and learnings |
| AGENTS.md | Reusable project instructions |
| skills/prd/ | Converts feature requests into PRDs |
| skills/ralph/ | Converts PRDs into structured JSON |
| flowchart/ | React + TypeScript visualization |

Note: The uploaded ZIP contains prd.json.example, not an active prd.json or progress.txt. Those are created during setup and execution.

## 5. End-to-end workflow

1. **Feature request:** Example – Add priority management to Tasket.
2. **PRD generation:** Define goals, requirements and user stories.
3. **PRD conversion:** Convert requirements into prd.json.
4. **Start Ralph:** ralph.sh selects Amp or Claude Code.
5. **Select story:** Pick highest-priority story where passes = false.
6. **Implement and test:** Read code → Implement → Run checks → Verify.
7. **Persist results:** Commit code, update PRD and append progress.
8. **Repeat:** Fresh AI instance picks the next incomplete story.
9. **Completion:** All stories pass → Emit completion signal → Stop loop.

## 6. Understanding prd.json

It acts as the execution backlog and tracks progress.

Example:

```json
{
  "id": "US-001",
  "title": "Add priority field",
  "acceptanceCriteria": [
    "Add priority column",
    "Migration succeeds",
    "Typecheck passes"
  ],
  "priority": 1,
  "passes": false,
  "notes": ""
}
```

Important fields:

| Field | Purpose |
|---|---|
| id | Unique story identifier |
| title | Story name |
| description | What needs to be achieved |
| acceptanceCriteria | Verifiable requirements |
| priority | Execution order |
| passes | Completion status |
| notes | Additional context |

**Story sizing rule:** Each story should be small enough to complete within one AI context window.

Good examples:
- Add database column.
- Create UI component.
- Update server action.
- Add filter dropdown.

Bad examples:
- Build entire dashboard.
- Implement complete authentication.
- Refactor entire API.

## 7. How ralph.sh works

| Step | Behaviour |
|---|---|
| 1 | Parses --tool and maximum iteration arguments |
| 2 | Defaults to Amp and 10 iterations |
| 3 | Validates tool selection |
| 4 | Identifies PRD, progress and archive paths |
| 5 | Archives previous run when branch name changes |
| 6 | Initializes progress file |
| 7 | Runs selected AI coding CLI |
| 8 | Checks output for completion signal |
| 9 | Repeats or exits |

Example commands:

```bash
# Amp
./ralph.sh 10

# Claude Code
./ralph.sh --tool claude 10
```

Conceptual execution:

```python
for iteration in range(max_iterations):

    output = invoke_fresh_ai_agent()

    if "<promise>COMPLETE</promise>" in output:
        break
```

The actual implementation is Bash, not Python.

**Important:** The shell script does not independently validate tests or update story status. These responsibilities are delegated to the AI agent through its instructions.

## 8. Context management and memory

Every iteration starts fresh. The agent reconstructs context using external files.

| Mechanism | What it remembers |
|---|---|
| Git history | What code was changed |
| prd.json | What is completed and pending |
| progress.txt | Execution learnings and discoveries |
| AGENTS.md / CLAUDE.md | Reusable project conventions and instructions |

### Two levels of knowledge

**A. Story-specific learnings**

Stored in progress.txt.

Example: A particular migration failed because a column already existed.

**B. Reusable codebase patterns**

Stored in AGENTS.md or CLAUDE.md.

Example: Always use the existing repository's database migration CLI.

Important: Persistent file-based context is not model training. The LLM is not fine-tuned.

## 9. Two skills included in the repository

| Skill | Responsibility | Output |
|---|---|---|
| PRD Skill | Converts product idea into detailed requirements | tasks/prd-feature.md |
| Ralph Skill | Converts existing PRD into executable stories | prd.json |

### PRD structure

1. Introduction / Overview
2. Goals
3. User Stories
4. Functional Requirements
5. Non-Goals
6. Design Considerations
7. Technical Considerations
8. Success Metrics
9. Open Questions

### Ralph conversion rules

- Stories must be small.
- IDs should be sequential.
- Priority should respect dependencies.
- All stories initially have passes = false.
- Every story must include Typecheck passes.
- UI stories must include browser verification using the dev-browser skill.

## 10. Feedback loops and quality control

| Check | Purpose |
|---|---|
| Typecheck | Detect type errors |
| Lint | Detect code-quality issues |
| Tests | Verify expected behaviour |
| Browser verification | Verify actual UI behaviour |
| Git commit | Preserve completed implementation |

Ralph relies on engineering feedback loops.

The agent is instructed to perform these checks; the shell loop itself does not independently validate their results.

## 11. Important limitations

| Limitation | Implication |
|---|---|
| Sequential execution | One story per iteration |
| Prompt-dependent | Poor instructions can produce poor implementation |
| File-based memory | Context depends on what gets recorded |
| No independent verification layer | Agent-reported success needs review |
| Iteration limit | Work can remain incomplete |
| Permission risks | Autonomous CLI permissions need sandboxing and controls |

The script uses --dangerously-allow-all for Amp and --dangerously-skip-permissions for Claude Code.

These settings are powerful but require careful sandboxing and scoped credentials.

## 12. How Ralph applies to Neo

Example: Build Tasket's project delivery-risk feature.

| Story | Implementation |
|---|---|
| US-001 | Create risk data model |
| US-002 | Retrieve overdue tasks and blocked dependencies |
| US-003 | Implement risk calculation |
| US-004 | Generate AI explanations |
| US-005 | Build risk dashboard |
| US-006 | Add automated tests |

**Expected outcome:**
- Working backend and frontend functionality.
- Automated tests.
- Git commits for individual stories.
- Documented implementation decisions.
- Feature ready for human review and release validation.

Ralph helps automate implementation. It does not guarantee that the resulting AI risk analysis is accurate or production-ready.

## 13. Ralph vs other agent frameworks

| Dimension | Ralph | LangGraph | CrewAI |
|---|---|---|---|
| Primary purpose | Autonomous coding loop | Stateful agent workflows | Multi-agent orchestration |
| Orchestration | Bash loop | Graph/state machine | Agent/task coordination |
| State | Files + Git | Explicit workflow state | Framework-managed |
| Execution | Sequential stories | Configurable graph | Configurable delegation |
| Complexity | Lightweight | More sophisticated | More specialised |

## 14. Quick revision – Questions and answers

**Q1. What is Ralph?**

An autonomous AI coding loop that repeatedly invokes coding agents until PRD stories are complete.

**Q2. What is its defining characteristic?**

Every iteration starts a fresh AI instance with clean context.

**Q3. Why fresh context?**

To keep execution focused and avoid context exhaustion or accumulated conversation noise.

**Q4. How does memory persist?**

Through Git history, prd.json, progress.txt and reusable project instruction files.

**Q5. What is prd.json?**

A structured backlog containing user stories, priorities, acceptance criteria and completion status.

**Q6. What triggers completion?**

The agent emits `<promise>COMPLETE</promise>` when all stories have passes = true.

**Q7. What is the role of ralph.sh?**

It invokes the selected AI CLI repeatedly, controls iteration limits and checks for the completion signal.

**Q8. What is the role of the PRD skill?**

Converts a feature idea into a detailed Product Requirements Document.

**Q9. What is the role of the Ralph skill?**

Converts an existing PRD into small, prioritised, executable JSON user stories.

**Q10. Does Ralph train the LLM?**

No. It persists context externally; it does not fine-tune the model.

**Q11. Does Ralph independently verify test results?**

No. It instructs the coding agent to run checks but does not independently validate them.

**Q12. What happens when the iteration limit is reached?**

Ralph exits, potentially leaving incomplete stories for investigation.

## 15. Final mental model

RALPH = 5 building blocks

1. PLAN – PRD + user stories.
2. EXECUTE – Fresh AI instance.
3. VERIFY – Tests + acceptance criteria.
4. REMEMBER – Git + progress + instructions.
5. REPEAT – Until complete.

### Three things to remember

1. Ralph is a harness, not an LLM.
2. Fresh context per iteration, persistent memory outside the LLM.
3. Small stories + verifiable acceptance criteria + feedback loops enable autonomous execution.

### Suggested next learning step

Compare Ralph with Cline. Focus on how each manages:
- Agent loop.
- Context management.
- Tool execution.
- Memory.
- Human approval.

This will help establish the difference between a coding agent and the harness that orchestrates it.