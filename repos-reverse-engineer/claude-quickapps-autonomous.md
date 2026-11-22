source: https://chatgpt.com/g/g-p-6a53e4cdacac81918a278058bfe33d10-deepai/c/6afa0b44-2aac-83e8-a797-20dfeeea9185

- The autonomous-coding folder in your claude-quickstarts-main repository demonstrates one of the most important concepts in modern AI development:

How to make an AI agent build an entire software application autonomously, across multiple sessions, without a developer having to continuously guide every step.

This is not simply an LLM generating code. It is an agent harness that gives Claude a development environment, tools, instructions, memory through files, testing capabilities, and a mechanism to continue working until the application is complete.

---

Agent 1: Initializer  
Session 1

Planning and setup  
Its job is not primarily to write the application. It prepares the project so future coding agents can execute independently.  
Responsibilities:

1. Read app_spec.txt.
2. Understand all requirements.
3. Generate feature_list.json containing at least 200 test cases.
4. Create init.sh to install dependencies and start the application.
5. Initialize Git.
6. Set up the project structure.
7. Optionally start implementing features.

Agent 2: Coding Agent  
Sessions 2 onwards

Execution and verification  
Its job is to progressively implement the features defined by the initializer.  
Responsibilities:

1. Read the application specification.
2. Read the feature backlog.
3. Read previous session progress.
4. Check Git history.
5. Run existing tests to identify regressions.
6. Select the highest-priority pending feature.
7. Implement that feature.
8. Test it through a real browser.
9. Mark the feature as passing only after verification.
10. Commit changes and update progress notes.

-----

Autonomous coding  
Product Specification  
app_spec.txt

AI Initializer Agent  
Breaks requirements into testable features

AI Coding Agent  
Implements features using tools

AI Testing Agent (same coding agent with browser tools)  
Tests, identifies bugs and fixes them  
Repeat until completion

---

**autonomous-coding/**

**autonomous_agent_demo.py**

Entry point

Starts and configures the autonomous coding process.

**agent.py**

Orchestrator

Controls sessions, agent execution and automatic continuation.

**client.py**

Agent configuration

Connects Claude SDK, configures tools, permissions and browser automation.

**security.py**

Security

Validates terminal commands before execution.

**progress.py**

Tracks completed and pending features.

**prompts.py**

Loads the instructions given to the agents.

**prompts/**

Contains the application specification and the instructions for each agent role.

- `app_spec.txt` — What to build.
- `initializer_prompt.md` — How to initialize the project.
- `coding_prompt.md` — How to continue development.

**requirements.txt**

Python dependencies.

**test_security.py**

Tests the terminal command security rules.





---



autonomous_agent_demo.py
asyncio.run(run_autonomous_agent(...))

agent.py
run_autonomous_agent()

while True
Creates a fresh Claude client every iteration.

run_agent_session()
client.query() → client.receive_response()

Claude Agent SDK
Model reasoning → Tool calls → Tool results → Further reasoning

Project changes
Code → Tests → Git → Progress files

This is what makes it autonomous across sessions.
The Python program keeps creating fresh agents and asking them to continue the work.

while True:
    client = create_client(project_dir, model)
    status, response = await run_agent_session(...)

----

This is the fundamental idea: persistent project state + fresh AI sessions + an autonomous execution loop

----

The initializer is instructed to create at least 200 features from app_spec.txt.
The important field is:
"passes": false
Once the agent implements and verifies the feature, it changes this to:
"passes": true

-----

START
  |
  v
Check ANTHROPIC_API_KEY
  |
  v
Check project directory
  |
  v
Does feature_list.json exist?
  |
  +---- NO ----------------------+
  |                             |
  v                             |
INITIALIZER AGENT               |
  |                             |
  v                             |
Read app_spec.txt               |
  |                             |
  v                             |
Generate 200+ features          |
  |                             |
  v                             |
Create init.sh                  |
  |                             |
  v                             |
Initialize Git                  |
  |                             |
  +-------------+---------------+
                |
                v
          CODING AGENT
                |
                v
       Read project context
                |
                v
       Verify existing features
                |
                v
       Select next pending feature
                |
                v
       Implement feature
                |
                v
       Test through browser
                |
          +-----+-----+
          |           |
        FAIL         PASS
          |           |
          v           v
      Fix bugs     Update passes=true
          |           |
          +-----+-----+
                |
                v
         Git commit
                |
                v
       Update progress notes
                |
                v
       Start fresh AI session
                |
                +------> Repeat

-------

Tool vs MCP

Tool
response = client.messages.create(
    model="claude-sonnet-4-5",
    tools=[
        {
            "name": "get_weather",
            "description": "Get weather",
            "input_schema": {...}
        }
    ],
    messages=[...]
)

MCP:
options = ClaudeAgentOptions(
    mcp_servers={
        "jira": {
            "type": "http",
            "url": "https://jira.example.com/mcp"
        }
    }
)
