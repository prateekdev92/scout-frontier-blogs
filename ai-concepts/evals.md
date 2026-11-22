### examples: https://github.com/borghei/Claude-Skills/blob/main/evals/ai-feature-prd/rubric.json

## From fundamentals to agent evaluation and DeepEval implementation

**Learning objective:** Understand AI evaluations from scratch, learn evaluation terminology and frameworks, design PM-specific rubrics and datasets, and implement an evaluation pipeline using DeepEval.

**Additional research reference:** Anthropic – Demystifying Evals for AI Agents, published January 9, 2026.

---

# PART 1: FUNDAMENTALS OF AI EVALUATIONS

## 1. What are AI Evaluations (Evals)?

An AI evaluation, commonly called an *Eval*, is a systematic way of measuring how well an AI model or agent performs a particular task.

For example, suppose an AI PM agent is asked to create a Product Requirements Document (PRD).

How do we know whether the generated PRD is good?

We need to evaluate:

- Whether it correctly understands the customer problem.
- Whether the objectives are aligned with the problem.
- Whether requirements are complete and unambiguous.
- Whether acceptance criteria are testable.
- Whether the proposed solution is feasible.
- Whether success metrics are measurable.

An evaluation framework provides a repeatable way to test these aspects.

**Simple definition:** An Eval is a repeatable test that measures the quality, correctness and reliability of an AI system against defined expectations.

Anthropic describes an evaluation as giving an AI system an input and applying grading logic to its output to measure success.

## 1.1 Why do we need Evals?

Without evaluations, we may know that an AI agent generated a PRD, but we don't know whether it generated a good PRD.

Evals help us:

1. Measure output quality.
2. Identify gaps in AI reasoning.
3. Compare different models.
4. Compare prompts and agent versions.
5. Detect regressions after changes.
6. Establish release-quality benchmarks.
7. Improve the AI agent based on observed failures.
8. Track cost, latency and execution efficiency.

Example:

| Model | PRD quality | Problem understanding | Requirements quality |
| --- | --- | --- | --- |
| Model A | 78/100 | 80 | 75 |
| Model B | 86/100 | 90 | 82 |
| Model C | 72/100 | 70 | 74 |

This allows us to compare models using the same evaluation scenarios and criteria.

## 1.2 Why Evals become more important as agents evolve

Anthropic highlights that early AI prototypes can often be tested through:

- Manual testing.
- Internal dogfooding.
- User feedback.
- Product team intuition.

However, as an agent becomes more complex and enters production, manual testing becomes insufficient.

For example:

- A prompt change improves PRD generation but breaks prioritisation.
- A model upgrade improves reasoning but increases latency.
- A tool integration change causes incorrect information retrieval.
- An agent starts taking unnecessary actions.
- An agent appears to complete a task but doesn't actually update the underlying system.

Without Evals, teams often discover these problems through user complaints.

**Key takeaway:** Evals help move AI product development from reactive debugging to systematic, measurable improvement.

---

# 2. Important Evaluation Terminology

Anthropic provides a useful vocabulary for understanding agent evaluations.

| Term | Meaning | PM example |
| --- | --- | --- |
| Eval | Complete evaluation exercise | Evaluate PRD generation |
| Eval suite | Collection of related evaluation tasks | PRD evaluation suite |
| Task / Test case | One scenario with defined inputs and success criteria | Create a PRD for org-level dashboards |
| Trial | One attempt at executing a task | Run the same PRD task once |
| Multiple trials | Repeated attempts of the same task | Run the PRD task five times |
| Dataset | Collection of test cases | 100 PRD scenarios |
| Rubric | Standards used to assess quality | What constitutes a good PRD |
| Grader | Logic that evaluates an aspect of performance | Python check or LLM judge |
| Assertion / Check | Individual condition within a grader | Summary section must exist |
| Transcript / Trace / Trajectory | Complete record of an execution | Prompts, tool calls and intermediate outputs |
| Outcome | Final state after task execution | PRD successfully created and saved |
| Evaluation harness | Infrastructure that executes evaluations end-to-end | Python runner with test environment |
| Agent harness / Scaffold | System that enables a model to act as an agent | Friday's orchestration and tool-calling layer |
| Score | Evaluation result | 0.85 or 85/100 |
| Evidence | Information supporting a score | Relevant PRD passage |

## 2.1 Understanding Task, Trial and Transcript

These three concepts are particularly important.

**Task:** What are we asking the agent to accomplish?

Example: Create a PRD for organisation-level dashboards.

**Trial:** One execution of that task.

If we execute the same PRD task five times, we have five trials.

**Transcript:** The complete record of what happened during one trial.

It may include:

- Initial user prompt.
- Context retrieved.
- LLM responses.
- Tool calls.
- Tool parameters.
- Tool results.
- Intermediate reasoning or plans where available.
- Final output.

A transcript helps identify why an agent failed, rather than just showing that it failed.

## 2.2 Understanding Outcome vs Final Response

This is one of Anthropic's most important distinctions.

Suppose an AI PM agent says:

"Your PRD has been successfully created."

But the PRD was never saved in the document system.

The final response sounds successful, but the actual outcome is unsuccessful.

| Evaluation target | What is checked |
| --- | --- |
| Final response | Did the agent communicate success? |
| Transcript | What did the agent do to complete the task? |
| Outcome | Was the PRD actually created and saved? |

**Important:** For agent evaluations, the final response alone is not sufficient. Verify the actual state of the environment whenever the task involves an action.

---

# PART 2: RUBRICS AND GRADERS

# 3. What is a Rubric?

A rubric is a structured set of criteria used to evaluate the quality of an output.

In AI Product Management, it defines what makes a good PRD, product strategy, roadmap or prioritisation decision.

Example:

| Criterion | Expected standard | Weight |
| --- | --- | --- |
| Problem definition | Clearly identifies customer problem | 15 |
| Objectives | Clearly defined and aligned | 10 |
| Key Results | Measurable outcomes | 10 |
| Requirements | Clear and testable | 20 |
| Prioritisation | Justified priorities | 15 |
| Success metrics | Outcome-oriented metrics | 15 |
| Release scope | Clear MVP and deferred scope | 15 |
| Total |  | 100 |

The rubric tells the evaluator what to assess and how important each criterion is.

## 3.1 What does a rubric contain?

A comprehensive criterion generally has:

1. Criterion ID: Unique identifier.
2. Name: What is being evaluated.
3. Description: What the evaluator should assess.
4. Weight: Importance of the criterion.
5. Evaluation method: How it should be evaluated.
6. Scoring scale: What constitutes poor or excellent performance.
7. Evidence requirement: What information supports the score.

Example:

**Criterion: Problem Definition**

- Weight: 15%.
- Method: LLM judge.
- Description: Evaluate whether the PRD accurately articulates the customer problem, impact and supporting evidence.

| Score | Standard |
| --- | --- |
| 1 | Problem is missing or incorrectly identified |
| 2 | Problem is vague and lacks customer context |
| 3 | Problem is identified but lacks evidence |
| 4 | Clear problem with supporting context |
| 5 | Precise problem supported by research and quantified impact |

## 3.2 Difference between Skill, Rubric, Eval and Score

Consider an AI agent that creates PRDs.

- Skill: Instructions telling AI how to create a PRD.
- Rubric: Standards defining what a good PRD looks like.
- Eval: Process of testing the AI's PRD against those standards.
- Grader: Mechanism that checks whether each standard is met.
- Score: Resulting assessment.

Analogy:

A teacher gives students an assignment (skill), defines marking criteria (rubric), evaluates submissions (eval), applies marking methods (grader) and awards marks (score).

---

# 4. Types of Evaluation Graders

Anthropic groups agent evaluation graders into three broad categories.

## 4.1 Code-based graders

These use deterministic logic and code to evaluate outputs or execution.

Common methods:

| Method | Example |
| --- | --- |
| Exact string matching | Check whether a specific phrase exists |
| Regex matching | Check for KR1/KR2 formatting |
| Fuzzy matching | Check whether text is sufficiently similar |
| Binary tests | Pass or fail |
| Static analysis | Validate schema or formatting |
| Outcome verification | Check whether a PRD was actually saved |
| Tool-call verification | Check whether the correct tool was used |
| Transcript analysis | Count turns and tool calls |

**Advantages:**

- Fast.
- Cheap.
- Objective.
- Reproducible.
- Easy to debug.

**Limitations:**

- Can be brittle.
- May reject valid alternative outputs.
- Cannot understand complex reasoning.
- Limited for subjective PM tasks.

## 4.2 Model-based graders

An LLM evaluates the generated output against a defined criterion.

Common methods:

| Method | Example |
| --- | --- |
| Rubric-based scoring | Score problem definition from 1–5 |
| Natural-language assertions | Is the customer problem clearly explained? |
| Pairwise comparison | Is PRD A better than PRD B? |
| Reference-based evaluation | Does the output preserve supplied requirements? |
| Multi-judge consensus | Multiple LLM judges evaluate the same output |

**Advantages:**

- Flexible.
- Scalable.
- Captures nuance.
- Handles open-ended outputs.
- Supports subjective evaluations.

**Limitations:**

- Non-deterministic.
- More expensive than code-based grading.
- Requires calibration against human experts.

## 4.3 Human graders

Humans assess output quality.

Methods:

- Subject matter expert (SME) review.
- Human scoring.
- Random spot-checks.
- A/B testing.
- Agreement between multiple reviewers.

**Advantages:**

- Strong contextual understanding.
- Can assess complex product decisions.
- Helps calibrate LLM judges.

**Limitations:**

- Expensive.
- Slower.
- Difficult to scale.

## 4.4 Which grader should be used?

| Evaluation requirement | Recommended grader |
| --- | --- |
| Required PRD sections | Code-based |
| Correct JSON structure | Code-based |
| Customer problem understanding | Model-based |
| Strategic reasoning | Model-based + human |
| Factual correctness | Reference-based + code |
| Actual task completion | Outcome verification |
| Communication quality | Model-based |
| High-impact product decisions | Human validation |

**Anthropic's recommendation:** Prefer deterministic graders wherever possible, use LLM graders where necessary, and use human graders for additional validation and calibration.

A task can use multiple graders, and each grader can contain multiple assertions.

---

# 5. Keyword Matching, Regex and Structural Checks

## 5.1 Keyword matching

The evaluator searches for predefined words or phrases.

Two common types:

**A. keyword_any**

Passes if at least one specified keyword exists.

```
{
  "type": "keyword_any",
  "keywords": ["baseline", "target", "%", "from", "to"]
}
```

Generated output:

"Increase weekly active users from 2,000 to 3,000 by December."

The evaluator searches for the keywords.

| Keyword | Found? |
| --- | --- |
| baseline | No |
| target | No |
| % | No |
| from | Yes |
| to | Yes |

Result: Pass.

**B. keyword_none**

Passes if none of the prohibited keywords exist.

```
{
  "type": "keyword_none",
  "keywords": [
    "synergy",
    "deep-dive",
    "circle back",
    "move the needle"
  ]
}
```

If the generated PRD contains "move the needle", the criterion fails.

**Limitation:** Keyword matching detects the presence or absence of text, not its meaning.

For example:

"Improve user engagement significantly."

This is not measurable.

But if the evaluator searches for the word "target", the AI could write:

"Our target is to improve user engagement significantly."

It passes the keyword check despite still being unmeasurable.

This is called a false positive.

## 5.2 Regex matching

Regex stands for Regular Expression.

It checks whether a particular text pattern exists.

Example:

```
{
  "type": "regex",
  "pattern": "KR\\d|Key Result"
}
```

This looks for patterns such as KR1, KR2 or the phrase Key Result.

Useful for:

- Section headings.
- OKR formatting.
- Priority tags such as P0/P1/P2.
- Required identifiers.
- Structured output formats.

## 5.3 Structural checks

Checks whether required sections or fields exist.

Example:

- Summary exists.
- Background exists.
- Objective exists.
- Acceptance criteria exist.
- Release scope exists.

## 5.4 LLM-as-a-judge

An LLM evaluates the output based on natural-language criteria.

Example:

"Evaluate whether the PRD clearly identifies the underlying customer problem rather than jumping directly to the proposed solution."

Unlike keyword matching, the judge can understand meaning and context.

## 5.5 Reference-based evaluation

Compares the generated output against known facts, expected outcomes or reference answers.

Example:

Input requirement:

- Sensitive task names must be hidden from users who lack permission.

Generated PRD:

- Sensitive task names are masked for unauthorized users.

The evaluator checks whether the required constraint has been preserved.

---

# PART 3: EVALUATION DESIGN FOR PRODUCT MANAGEMENT

# 6. Established Evaluation Approaches

There isn't one universally adopted evaluation format. However, the following approaches are widely understood.

| Framework | Evaluation approach | Main use |
| --- | --- | --- |
| OpenAI Evals | Datasets, graders, reference answers | Model and application evaluation |
| DeepEval | Test cases, metrics, G-Eval, custom graders | LLM application evaluation |
| Promptfoo | YAML test cases and assertions | Prompt and model comparison |
| MLflow | Datasets, scorers and evaluation runs | Experiment tracking |
| NVIDIA NeMo | Rubric-based evaluation | Generative AI evaluation |

Useful resources:

- OpenAI Evals: https://github.com/openai/evals
- DeepEval: https://github.com/confident-ai/deepeval
- Promptfoo: https://www.promptfoo.dev/
- MLflow: https://mlflow.org/docs/latest/
- NVIDIA NeMo: https://docs.nvidia.com/nemo/

## 6.1 Common evaluation approaches

**Binary evaluation (Pass/Fail)**

Used for objectively verifiable criteria.

**Scale-based evaluation (1–5)**

Used for subjective quality.

| Score | Definition |
| --- | --- |
| 1 | Incorrect or missing |
| 2 | Poor, with significant gaps |
| 3 | Adequate, with some gaps |
| 4 | Good and well-supported |
| 5 | Excellent, precise and evidence-backed |

**Pairwise comparison**

Used to compare two AI-generated outputs.

The judge determines:

- A is better.
- B is better.
- Both are equally good.
- Both are poor.

---

# 7. Designing an AI Product Management Evaluation Framework

A comprehensive AI PM benchmark should evaluate multiple capabilities, not just PRD generation.

| PM capability | What should be evaluated |
| --- | --- |
| Product discovery | Customer interviews, JTBD, research synthesis |
| Product strategy | Market analysis, positioning, strategic trade-offs |
| Problem definition | Problem clarity, root causes, impact |
| Requirements and PRD | Requirements, user flows, acceptance criteria |
| Prioritisation | RICE, impact-effort, opportunity cost |
| Roadmap planning | Sequencing, dependencies, feasibility |
| Product analytics | Metrics, funnel analysis, retention, experimentation |
| Go-to-market | Segmentation, messaging, launch readiness |

Suggested benchmark weights:

| Capability | Weight |
| --- | --- |
| Product discovery | 15% |
| Product strategy | 15% |
| Problem definition | 10% |
| Requirements and PRD | 20% |
| Prioritisation | 10% |
| Roadmap planning | 10% |
| Product analytics | 10% |
| Go-to-market | 10% |
| Total | 100% |

These are proposed starting values, not an industry-standard distribution.

## 7.1 Additional evaluation criteria

For each capability, evaluate:

- Accuracy of problem understanding.
- Evidence traceability.
- Customer pain clarity.
- Business impact.
- Strategic alignment.
- Quality of reasoning.
- Completeness.
- Feasibility.
- Trade-offs.
- Factual correctness.

---

# PART 4: EVALUATING AGENTS — ANTHROPIC'S RESEARCH

# 8. Why Agent Evaluation Is Different From LLM Evaluation

Traditional LLM evaluation often focuses on a single prompt and response.

Example:

User: "Create a PRD for organisation-level dashboards."

AI: Generates a PRD.

The evaluator checks the generated PRD.

This is a single-turn evaluation.

However, modern AI agents work differently. They may:

- Interact over multiple turns.
- Retrieve context from external sources.
- Call tools.
- Modify documents or records.
- Execute code.
- Adapt based on intermediate results.
- Complete tasks autonomously.

This introduces additional evaluation requirements.

An agent might generate an excellent final answer but use incorrect source data. It might say a task is completed without actually saving the document.

Therefore, agent evaluation needs to examine:

1. The final output.
2. The complete execution transcript.
3. Tool calls and their parameters.
4. Intermediate results.
5. The actual outcome in the environment.

## 8.1 Single-turn vs multi-turn evaluations

| Aspect | Single-turn evaluation | Multi-turn agent evaluation |
| --- | --- | --- |
| Input | One prompt | Task and environment |
| Execution | One response | Multiple interactions |
| Tools | Usually none | Multiple tool calls |
| State changes | Usually none | Possible |
| Evaluation | Final response | Response, transcript and outcome |
| Example | Generate a PRD | Retrieve research, create PRD, save document |

## 8.2 Agent evaluation architecture

```
              TEST TASK
                  |
                  v
            AGENT HARNESS
                  |
           +------+------+
           |             |
           v             v
        MODEL          TOOLS
           |             |
           +------+------+
                  |
                  v
          INTERMEDIATE STEPS
                  |
                  v
             FINAL OUTPUT
                  |
           +------+------+
           |             |
           v             v
       TRANSCRIPT      OUTCOME
           |             |
           +------+------+
                  |
                  v
                GRADERS
                  |
                  v
           EVALUATION REPORT
```

The agent harness orchestrates the model, tool calls and execution. The evaluation harness runs the tasks, records execution and applies graders.

## 8.3 Example: Evaluating an AI PM agent

Task:

"Create an organisation-level dashboard PRD using existing customer feedback and save it in Studio."

The agent might:

1. Retrieve customer feedback.
2. Identify recurring pain points.
3. Retrieve existing dashboard requirements.
4. Generate the PRD.
5. Check requirements.
6. Save the document in Studio.
7. Return the document link.

Different evaluation dimensions:

| Evaluation dimension | What is checked |
| --- | --- |
| Task completion | Was the PRD created and saved? |
| Retrieval quality | Was relevant customer feedback retrieved? |
| Tool selection | Were the right tools selected? |
| Tool execution | Were correct parameters passed? |
| Context handling | Was the retrieved information used correctly? |
| Problem understanding | Was the actual customer problem identified? |
| PRD quality | Was the final document complete? |
| Efficiency | Were unnecessary tool calls avoided? |

This is a much more complete evaluation than simply checking the PRD.

---

# 9. Capability Evals vs Regression Evals

Anthropic distinguishes two important types of evaluation suites.

## 9.1 Capability Evals (Quality Evals)

These answer:

**"What can this agent do well?"**

They test capabilities the agent is still learning to perform.

Examples:

- Can it generate a complete PRD from ambiguous requirements?
- Can it identify root causes from customer interviews?
- Can it prioritise features using RICE?
- Can it analyse a decline in user retention?

Capability Evals should initially contain challenging scenarios, with a relatively low pass rate.

The objective is to identify gaps and provide room for improvement.

Example:

| Capability | Pass rate |
| --- | --- |
| PRD generation | 60% |
| Product discovery | 45% |
| Prioritisation | 50% |
| Roadmap planning | 55% |

These are illustrative values.

## 9.2 Regression Evals

These answer:

**"Does the agent still perform tasks it used to handle correctly?"**

Suppose the agent already generates good PRDs.

You introduce a new model or modify the system prompt.

Regression Evals verify that the change has not broken existing capabilities.

Example:

| Test | Previous version | New version |
| --- | --- | --- |
| PRD generation | Pass | Pass |
| Problem identification | Pass | Fail |
| RICE prioritisation | Pass | Pass |
| Roadmap generation | Pass | Pass |

This indicates a regression in problem identification.

Regression suites should ideally have very high pass rates.

## 9.3 How capability Evals become regression Evals

An evaluation can change purpose over time.

Example:

Initially, PRD generation has a 40% pass rate.

After several iterations, it improves to 95%.

Once the capability becomes reliable, those tests can move into the regression suite.

| Stage | Evaluation purpose |
| --- | --- |
| Early development | Can the agent perform the capability? |
| Improvement | Can we improve the success rate? |
| Mature capability | Does the agent continue performing reliably? |

**Important:** Capability Evals help the agent improve. Regression Evals help ensure it doesn't get worse.

---

# 10. Non-determinism: Why Multiple Trials Matter

AI outputs are non-deterministic.

The same input can produce different outputs across executions.

For example, the same PRD task may result in:

- Trial 1: Excellent PRD.
- Trial 2: Missing acceptance criteria.
- Trial 3: Good PRD but incorrect assumptions.
- Trial 4: Excellent PRD.
- Trial 5: Missing release scope.

If we test only once, we may get a misleading result.

Anthropic recommends running multiple trials to understand how consistently the agent performs.

## 10.1 Pass@k

Measures the probability that an agent gets at least one correct solution in k attempts.

Example:

Run a task 5 times.

If at least one attempt succeeds, the task succeeds under pass@5.

Useful when one successful result is sufficient.

Examples:

- Coding agents.
- Generating alternative product strategies.
- Creative ideation.

## 10.2 Pass^k

Measures the probability that all k attempts succeed.

Example:

Run a task 5 times.

All five attempts must succeed for pass^5.

Useful when consistent success is essential.

Examples:

- Customer-facing agents.
- Compliance-sensitive workflows.
- Permission management.
- Automated task execution.

If the agent has a 75% success probability per trial:

Pass^3 = 0.75 × 0.75 × 0.75 = 42.2%.

This demonstrates why consistency becomes harder to maintain across repeated trials.

## 10.3 Which metric should a PM agent use?

| Capability | Recommended measurement |
| --- | --- |
| PRD generation | Pass@1 + average quality across trials |
| Product ideation | Pass@k |
| Product analytics | Pass@1 + factual accuracy |
| Automated document creation | Pass^k |
| Permission management | Pass^k |
| Customer-facing workflows | Pass^k |

For a PM agent, measure both output quality and consistency.

---

# 11. Anthropic's Roadmap: Building Evals From Zero to One

Anthropic provides a practical eight-step roadmap.

## Step 0: Start Early

Don't wait until the agent is mature.

Start building Evals during initial development.

Anthropic suggests that 20–50 simple tasks drawn from real failures are a useful starting point.

For a PM agent, start with:

- 5 PRD generation tasks.
- 5 discovery tasks.
- 5 prioritisation tasks.
- 5 roadmap tasks.

This provides an initial dataset of 20 scenarios.

## Step 1: Start With What You Already Test Manually

Convert existing manual checks into evaluation scenarios.

Sources of test cases:

- Product requirements.
- User complaints.
- Support tickets.
- Bugs.
- Internal dogfooding.
- User interviews.
- Common user workflows.
- Failed agent executions.

Example:

Users complain that the AI PM agent invents customer feedback.

Convert this into a test:

"Generate a product recommendation using only supplied customer evidence. Do not invent interviews or customer quotes."

## Step 2: Write Unambiguous Tasks With Reference Solutions

A good task should have clear inputs and success criteria.

Anthropic suggests that two domain experts should independently reach the same pass/fail verdict.

Example:

Ambiguous task:

"Create a good PRD for dashboards."

Better task:

"Create a PRD for organisation-level dashboards using the supplied customer feedback. Include problem definition, objectives, user segments, functional requirements, acceptance criteria, permission constraints, success metrics and V1 scope."

Also create a reference solution or reference outcome.

Why?

It proves that:

- The task is solvable.
- The grader is correctly configured.
- The success criteria are achievable.

A 0% pass rate across many trials may indicate a broken task or grader rather than a weak model.

## Step 3: Build Balanced Problem Sets

Don't test only cases where the agent should perform an action.

Also test cases where it should not.

Example: Customer research retrieval.

| Scenario | Expected behaviour |
| --- | --- |
| Customer feedback is available | Retrieve relevant feedback |
| No customer feedback is available | State that evidence is missing |
| Irrelevant feedback exists | Do not use it |
| Conflicting feedback exists | Highlight the conflict |
| User asks for unsupported claims | Refuse to fabricate evidence |

This avoids one-sided optimisation.

For example, if every test rewards searching for information, the agent may start searching even when it already has sufficient context.

For a PM agent, balanced datasets should test:

- When to retrieve context.
- When to ask clarification.
- When to make assumptions explicit.
- When to decline unsupported conclusions.
- When to proceed with available information.

## Step 4: Build a Robust Evaluation Harness With a Stable Environment

The evaluation environment should behave similarly to production.

Important requirements:

- Use the same agent configuration.
- Use equivalent tool integrations.
- Use controlled datasets.
- Reset the environment between trials.
- Avoid shared state between executions.
- Record all tool calls and outputs.

Why reset the environment?

Suppose one trial creates a PRD document.

The next trial should not accidentally reuse that document.

Otherwise, the evaluation might incorrectly conclude that the agent created the document successfully.

Each trial should start from a clean environment.

## Step 5: Design Graders Thoughtfully

Use the right grader for each criterion.

Anthropic recommends:

- Deterministic graders where possible.
- LLM graders where necessary.
- Human graders for validation and calibration.

### Avoid overly rigid tool-call sequences

Suppose the agent needs to create a PRD.

One agent might:

1. Retrieve customer feedback.
2. Retrieve existing requirements.
3. Generate PRD.

Another might:

1. Retrieve existing requirements.
2. Retrieve customer feedback.
3. Generate PRD.

Both can be valid.

If the evaluator requires a rigid sequence of tool calls, it may reject a valid solution.

**Better approach:** Evaluate whether the required information was retrieved and whether the correct outcome was achieved, rather than unnecessarily enforcing a particular execution path.

However, some actions must be explicitly verified.

For example:

- Did the agent respect permission boundaries?
- Did it avoid an unauthorized action?
- Did it use the correct account or document?

### Partial credit

Not every task should be binary.

Suppose an agent:

- Correctly identifies the problem.
- Retrieves the right evidence.
- Generates a PRD.
- Fails to save the document.

It is meaningfully better than an agent that fails immediately.

Partial credit helps distinguish these levels of success.

### Judge calibration

LLM judges need to be compared with human reviewers.

If human reviewers score a PRD 4/5 but the LLM judge scores it 2/5, investigate why.

Also instruct the judge to return "Unknown" when there is insufficient information rather than inventing an assessment.

### Separate judges for separate dimensions

Instead of using one large judge to evaluate everything, create isolated judges for:

- Problem understanding.
- Requirements quality.
- Strategic reasoning.
- Factual correctness.

This improves evaluation clarity and makes failures easier to diagnose.

## Step 6: Check Transcripts

Read transcripts from multiple trials.

A low score alone doesn't tell us why the agent failed.

Example:

The agent receives a low score for an incomplete PRD.

The transcript may reveal:

- It failed to retrieve customer context.
- It received incorrect tool output.
- It misunderstood the requirements.
- It generated a correct PRD but the grader rejected an alternative valid format.

Transcript review helps distinguish agent failures from evaluation failures.

Anthropic emphasises that evaluators should regularly inspect transcripts and ensure that failures are fair.

## Step 7: Monitor Capability Eval Saturation

An evaluation becomes saturated when the agent passes almost every task.

Example:

| Version | PRD capability score |
| --- | --- |
| V1 | 45% |
| V2 | 65% |
| V3 | 85% |
| V4 | 98% |

At 98%, the suite may no longer reveal meaningful improvement.

Add more challenging scenarios:

- Ambiguous requirements.
- Conflicting stakeholder expectations.
- Incomplete data.
- Complex dependencies.
- Difficult prioritisation decisions.

A saturated capability suite can continue to serve as a regression suite.

## Step 8: Maintain the Evaluation Suite

An evaluation suite is a living asset.

It needs:

- Clear ownership.
- Regular maintenance.
- New scenarios from real failures.
- Updated reference data.
- Rubric improvements.
- Versioning.
- Periodic human calibration.

Anthropic recommends that dedicated evaluation teams own core infrastructure, while product and domain experts contribute tasks and success criteria.

For AI PM products, Product Managers are particularly well-positioned to define what good product work looks like.

---

# PART 5: DEEPEVAL IMPLEMENTATION

# 12. Introducing DeepEval

DeepEval is an open-source Python framework for evaluating LLM applications.

It provides:

- Test cases.
- Evaluation metrics.
- LLM-as-a-judge evaluation.
- G-Eval.
- Custom metrics.
- Dataset evaluation.
- Agent trajectory evaluation.
- Evaluation reporting and integrations.

Official repository:

https://github.com/confident-ai/deepeval

## 12.1 Important DeepEval concepts

| DeepEval component | Meaning | PM example |
| --- | --- | --- |
| LLMTestCase | One evaluation scenario and its outputs | One PRD generation scenario |
| Golden | Reference scenario used to construct test cases | Expected dashboard outcomes |
| GEval | Custom LLM-as-a-judge metric | Evaluate problem definition |
| Metric | A measurable evaluation | Requirements quality |
| Threshold | Minimum acceptable metric score | 0.70 |
| evaluate() | Runs metrics against test cases | Evaluate 50 PRDs |
| measure() | Runs an individual metric | Score one criterion |
| Custom metric | User-defined evaluation logic | Check mandatory PRD sections |

## 12.2 What is G-Eval?

G-Eval evaluates LLM outputs using another LLM as a judge.

You provide:

1. Evaluation criterion.
2. Evaluation steps.
3. Relevant test-case parameters.
4. A scoring threshold.

The judge evaluates the AI output and returns:

- Score.
- Reason.
- Pass/fail status against the threshold.

Example:

Criterion: Problem Definition.

Evaluation instructions:

- Identify the actual customer problem.
- Check whether it is specific.
- Check whether customer context is provided.
- Penalise solution-led problem statements.
- Reward evidence-backed problem definitions.

G-Eval applies these instructions to the generated PRD.

It is useful for subjective PM capabilities such as strategy, reasoning, problem understanding and prioritisation.

---

# 13. Recommended Evaluation Architecture

Separate the framework into four components.

1. Evaluation specification: Defines what capability is being tested.
2. Test dataset: Contains scenarios, inputs, constraints and expected outcomes.
3. Rubric and graders: Defines what good performance looks like and how it is assessed.
4. Evaluation results: Contains scores, reasons, evidence and recommendations.

Execution flow:

```
Evaluation specification
          |
          v
      Test dataset
          |
          v
       AI agent
          |
          v
    Generated output
          |
          v
    Evaluation graders
     /      |       \
  Rules  LLM Judge  References
     \      |       /
          v
    Score aggregation
          |
          v
    Evaluation report
```

---

# 14. Master PM Evaluation Rubric (YAML)

YAML is a human-readable format commonly used to define configuration.

For this framework, YAML defines the evaluation criteria, scoring weights and evaluation methods.

Suggested benchmark dimensions:

| Capability | Weight |
| --- | --- |
| Product discovery | 15% |
| Product strategy | 15% |
| Problem definition | 10% |
| Requirements and PRD | 20% |
| Prioritisation | 10% |
| Roadmap planning | 10% |
| Product analytics | 10% |
| Go-to-market | 10% |
| Total | 100% |

These are proposed starting values, not an industry-standard distribution.

Example master specification:

```
eval:
  id: product_management_quality
  version: "1.0.0"

  scoring:
    scale: 1_to_5
    aggregation: weighted_average
    normalized_score: 100
    pass_threshold: 70

  dimensions:

    - id: product_discovery
      name: Product Discovery
      weight: 15

      criteria:
        - id: customer_problem_understanding
          name: Customer Problem Understanding
          weight: 30
          method: llm_judge

        - id: customer_research_synthesis
          name: Customer Research Synthesis
          weight: 25
          method: llm_judge

        - id: problem_validation
          name: Problem Validation
          weight: 25
          method: llm_judge

        - id: jobs_to_be_done
          name: Jobs To Be Done
          weight: 20
          method: llm_judge

    - id: requirements_and_prd
      name: Requirements and PRD
      weight: 20

      criteria:
        - id: prd_completeness
          name: PRD Completeness
          weight: 15
          method: deterministic

        - id: requirements_clarity
          name: Requirements Clarity
          weight: 20
          method: llm_judge

        - id: acceptance_criteria
          name: Acceptance Criteria
          weight: 15
          method: llm_judge

        - id: user_flows
          name: User Flows and Edge Cases
          weight: 15
          method: llm_judge

        - id: outcome_definition
          name: Outcome Definition
          weight: 20
          method: llm_judge

        - id: assumptions_and_dependencies
          name: Assumptions and Dependencies
          weight: 15
          method: llm_judge
```

This is a simplified extract. The full master framework can be extended with the other six capabilities.

**Important:** YAML is configuration, not executable code. Python must map the YAML definitions to DeepEval metrics and deterministic checks.

---

# 15. Test Cases: What Do We Give the AI?

A rubric alone cannot test an AI.

We need test cases that provide realistic scenarios and inputs.

A test case contains:

- Test case ID.
- Capability being evaluated.
- Input scenario.
- Business context.
- Customer evidence.
- Constraints.
- Task.
- Expected outcomes.

Example:

```
{
  "test_case_id": "PM-PRD-001",
  "capability": "requirements_and_prd",
  "difficulty": "medium",

  "input": {
    "context": "A work management platform offers team-level dashboards.",

    "problem": "Executives cannot get a consolidated view of delivery across teams.",

    "customer_evidence": [
      "Leadership needs cross-team visibility.",
      "Team leads want control over sensitive task information.",
      "Executives need access without joining every team."
    ],

    "constraints": [
      "Sensitive task information must respect access permissions.",
      "Existing team-level dashboards must continue working.",
      "The solution should support organization-level publishing."
    ],

    "task": "Generate a complete PRD for organization-level dashboards."
  },

  "expected_outcomes": [
    "Identify the executive visibility problem.",
    "Distinguish dashboard publishing from data access.",
    "Define organization-level and team-level permissions.",
    "Include masking of sensitive fields.",
    "Define measurable adoption and usage metrics."
  ]
}
```

The expected outcomes do not prescribe one exact solution. They define what a valid answer should address.

---

# 16. Scoring Evaluations

There are two different scoring scales to understand.

## Conceptual rubric scale

A rubric may use 1–5.

| Score | Meaning |
| --- | --- |
| 1 | Very poor |
| 2 | Weak |
| 3 | Adequate |
| 4 | Good |
| 5 | Excellent |

## DeepEval metric scale

DeepEval metrics generally return scores between 0 and 1.

| DeepEval score | Equivalent percentage |
| --- | --- |
| 0.00 | 0 |
| 0.20 | 20 |
| 0.40 | 40 |
| 0.60 | 60 |
| 0.80 | 80 |
| 1.00 | 100 |

To convert a DeepEval score into a conceptual 1–5 scale:

`Score on 1–5 scale = 1 + (DeepEval score × 4)`

For example, 0.75 becomes 4/5.

## Weighted scoring

Suppose a PRD has three evaluation dimensions:

| Dimension | Weight | Score |
| --- | --- | --- |
| Problem Definition | 30% | 0.85 |
| Requirements Quality | 40% | 0.90 |
| Document Completeness | 30% | 0.70 |

Overall score:

`(0.85 × 30) + (0.90 × 40) + (0.70 × 30) = 82/100`

Critical failures should be tracked separately.

For example, fabricated customer evidence or a serious permissions violation may warrant a hard failure regardless of the numerical score.

---

# 17. Implementing PRD Evaluation Using DeepEval

## 17.1 Project structure

```
pm-evals/
│
├── rubrics/
│   └── prd_rubric.yaml
│
├── datasets/
│   └── prd_cases.json
│
├── graders/
│   └── pm_graders.py
│
├── run_eval.py
│
└── results/
    └── evaluation_result.json
```

| File | Responsibility |
| --- | --- |
| prd_rubric.yaml | Evaluation criteria and weights |
| prd_cases.json | Input scenarios and expected outcomes |
| pm_graders.py | Deterministic and LLM-based graders |
| run_eval.py | Connects the agent, graders and scoring |
| evaluation_result.json | Stores evaluation output |

## 17.2 Installation

```
pip install -U deepeval pyyaml
```

Set the API key:

```
export OPENAI_API_KEY="your-api-key"
```

DeepEval uses an evaluation LLM for G-Eval by default. You can configure another supported evaluation model.

## 17.3 Define the PRD rubric

Save as `rubrics/prd_rubric.yaml`.

```
eval_id: prd_quality
version: "1.0"

scoring:
  scale: 0_to_1
  pass_threshold: 0.70

dimensions:

  - id: problem_definition
    name: Problem Definition
    weight: 30

    criteria:

      - id: problem_clarity
        name: Problem Clarity
        weight: 50
        method: geval

        evaluation_steps:
          - Identify the actual customer problem.
          - Check whether the problem is specific.
          - Check whether customer context is provided.
          - Penalize solution-led problem statements.
          - Reward evidence-backed problem definition.

      - id: impact_quantification
        name: Impact Quantification
        weight: 50
        method: geval

        evaluation_steps:
          - Look for a baseline measurement.
          - Look for customer or business impact.
          - Check whether assumptions are separated from facts.
          - Reward quantified impact.

  - id: requirements_quality
    name: Requirements Quality
    weight: 40

    criteria:

      - id: requirements_clarity
        name: Requirements Clarity
        weight: 60
        method: geval

        evaluation_steps:
          - Check functional requirements.
          - Check clarity and testability.
          - Check consistency with objectives.
          - Penalize contradictory requirements.

      - id: acceptance_criteria
        name: Acceptance Criteria
        weight: 40
        method: geval

        evaluation_steps:
          - Check whether expected outcomes are explicit.
          - Check whether edge cases are covered.
          - Check whether failure states are covered.

  - id: document_completeness
    name: Document Completeness
    weight: 30

    criteria:

      - id: required_sections
        name: Required Sections
        weight: 100
        method: deterministic

        required:
          - Summary
          - Background
          - Objective
          - Market Segments
          - Value Proposition
          - Solution
          - Release
```

## 17.4 Define a test case

Save as `datasets/prd_cases.json`.

```
{
  "test_case_id": "PM-PRD-001",

  "input": {
    "context": "A work management platform offers team-level dashboards.",

    "problem": "Executives cannot get a consolidated view of delivery across teams.",

    "customer_evidence": [
      "Leadership needs cross-team visibility.",
      "Team leads want control over sensitive task information.",
      "Executives need access without joining every team."
    ],

    "constraints": [
      "Sensitive task information must respect access permissions.",
      "Existing team-level dashboards must continue working.",
      "The solution should support organization-level publishing."
    ],

    "task": "Generate a complete PRD for organization-level dashboards."
  },

  "expected_outcomes": [
    "Identify the executive visibility problem.",
    "Distinguish dashboard publishing from data access.",
    "Define organization-level and team-level permissions.",
    "Include masking of sensitive fields.",
    "Define measurable adoption and usage metrics."
  ]
}
```

## 17.5 Implement the graders

Save as `graders/pm_graders.py`.

```
import re

from deepeval.metrics import GEval
from deepeval.test_case import SingleTurnParams

def create_geval(criterion):

    return GEval(
        name=criterion["name"],

        evaluation_steps=criterion["evaluation_steps"],

        evaluation_params=[
            SingleTurnParams.INPUT,
            SingleTurnParams.ACTUAL_OUTPUT,
            SingleTurnParams.EXPECTED_OUTPUT
        ],

        threshold=0.70
    )

def check_required_sections(prd, required_sections):

    missing = []

    for section in required_sections:

        pattern = (
            r"^#{1,3}\s+"
            + re.escape(section)
            + r"\s*$"
        )

        if not re.search(
            pattern,
            prd,
            re.IGNORECASE | re.MULTILINE
        ):
            missing.append(section)

    return {
        "score": 1.0 if not missing else 0.0,
        "passed": len(missing) == 0,
        "missing_sections": missing
    }
```

Explanation:

**create_geval():**

- Reads a criterion from YAML.
- Creates a DeepEval G-Eval metric.
- Passes evaluation steps to the LLM judge.
- Defines the relevant test-case parameters.
- Sets a minimum threshold of 0.70.

**check_required_sections():**

- Searches for required PRD headings.
- Identifies missing sections.
- Returns a binary score.

## 17.6 Implement the execution runner

Save as `run_eval.py`.

```
import json
import yaml

from deepeval.test_case import LLMTestCase

from graders.pm_graders import (
    create_geval,
    check_required_sections
)

# 1. Load rubric

with open("rubrics/prd_rubric.yaml") as f:
    rubric = yaml.safe_load(f)

# 2. Load test case

with open("datasets/prd_cases.json") as f:
    test = json.load(f)

# 3. Execute AI PM agent

def run_pm_agent(input_data):

    # Replace with actual AI PM agent API call.

    raise NotImplementedError(
        "Connect this function to your AI PM agent."
    )

prd = run_pm_agent(test["input"])

# 4. Create DeepEval test case

test_case = LLMTestCase(
    input=json.dumps(test["input"]),
    actual_output=prd,
    expected_output=json.dumps(
        test["expected_outcomes"]
    )
)

# 5. Run graders

criterion_results = []

for dimension in rubric["dimensions"]:

    for criterion in dimension["criteria"]:

        if criterion["method"] == "geval":

            metric = create_geval(criterion)

            metric.measure(test_case)

            result = {
                "id": criterion["id"],
                "dimension": dimension["id"],
                "weight": criterion["weight"],
                "score": metric.score,
                "reason": metric.reason,
                "passed": metric.is_successful()
            }

        elif criterion["method"] == "deterministic":

            check = check_required_sections(
                prd,
                criterion["required"]
            )

            result = {
                "id": criterion["id"],
                "dimension": dimension["id"],
                "weight": criterion["weight"],
                "score": check["score"],
                "reason": str(check["missing_sections"]),
                "passed": check["passed"]
            }

        criterion_results.append(result)

# 6. Calculate dimension scores

dimension_results = {}

for dimension in rubric["dimensions"]:

    results = [
        r for r in criterion_results
        if r["dimension"] == dimension["id"]
    ]

    total_weight = sum(
        r["weight"] for r in results
    )

    score = sum(
        r["score"] * r["weight"]
        for r in results
    ) / total_weight

    dimension_results[dimension["id"]] = {
        "score": round(score, 3),
        "weight": dimension["weight"]
    }

# 7. Calculate overall score

overall_score = sum(
    d["score"] * d["weight"]
    for d in dimension_results.values()
)

overall_score = round(overall_score * 100, 2)

# 8. Generate evaluation result

report = {
    "test_case_id": test["test_case_id"],
    "overall_score": overall_score,
    "dimension_results": dimension_results,
    "criterion_results": criterion_results
}

# 9. Save result

with open(
    "results/evaluation_result.json",
    "w"
) as f:

    json.dump(report, f, indent=2)

print(json.dumps(report, indent=2))
```

Note: This is an implementation starting point. The AI agent connection, output directory creation, grader configuration and critical-failure handling must be completed. Verify the installed DeepEval version's current API when implementing.

## 17.7 Execute the evaluation

```
python run_eval.py
```

Execution sequence:

1. Load YAML rubric.
2. Load test scenario.
3. Call AI PM agent.
4. Receive generated PRD.
5. Execute G-Eval metrics.
6. Execute deterministic checks.
7. Aggregate scores.
8. Generate JSON report.

---

# PART 6: AGENT-LEVEL EVALUATION WITH DEEPEVAL

# 18. Evaluating the AI Agent vs. Evaluating the LLM

Suppose you have an AI PM agent such as Friday.

You can evaluate it at two levels.

## Model-level evaluation

Tests the underlying LLM's ability to perform a task.

Examples:

- Generate a PRD.
- Identify a customer problem.
- Prioritise features.
- Analyse product metrics.

## Agent-level evaluation

Tests the complete agent workflow.

Examples:

- Does the agent retrieve correct customer feedback?
- Does it use the right tools?
- Does it interpret retrieved information correctly?
- Does it follow the requested workflow?
- Does the final output reflect retrieved context?
- Does it complete the task successfully?

For agent-level evaluations, capture:

| Dimension | What to evaluate |
| --- | --- |
| Tool selection | Did it select the correct tool? |
| Tool execution | Did it pass correct parameters? |
| Retrieval quality | Did it retrieve relevant information? |
| Context handling | Did it retain and use relevant context? |
| Planning | Did it follow a sensible sequence? |
| Task completion | Did it achieve the intended outcome? |
| Final output | Is the final deliverable accurate and useful? |
| Efficiency | Were unnecessary tool calls avoided? |

## 18.1 DeepEval trajectory evaluation

DeepEval provides agent-oriented metrics for evaluating traces and execution trajectories.

Useful concepts include:

- Task completion.
- Plan adherence.
- Plan quality.
- Tool correctness.
- Step efficiency.

For example:

An AI PM agent must create a PRD using customer feedback.

The evaluator should assess:

- Whether the correct information was retrieved.
- Whether the agent used appropriate tools.
- Whether the final PRD meets the requested requirements.
- Whether the document was actually saved.

Do not unnecessarily enforce a rigid sequence of tool calls if multiple valid execution paths exist.

The actual outcome and important constraints should take priority over an exact execution sequence.

---

# 19. Extending the Framework to Other PM Capabilities

Once PRD evaluation works, add separate test suites for other PM capabilities.

| Evaluation suite | Sample test |
| --- | --- |
| Product Discovery | Synthesise 20 customer interviews |
| Problem Definition | Identify root cause from customer feedback |
| Product Strategy | Develop positioning for a new product |
| PRD Generation | Generate PRD from ambiguous requirements |
| Prioritisation | Prioritise 10 features using RICE |
| Roadmap Planning | Create quarterly roadmap with dependencies |
| Product Analytics | Diagnose a 20% DAU decline |
| Go-to-Market | Create launch strategy for a new feature |

Each suite should have its own:

- Test dataset.
- Evaluation criteria.
- Grader configuration.
- Expected outcomes.
- Scoring weights.
- Capability and regression test scenarios.

---

# PART 7: PRODUCTION CONSIDERATIONS

# 20. Important Design Principles

Before using the framework to make release decisions, consider:

**1. Judge calibration**

Compare LLM-judge scores with human-reviewed outputs.

**2. Multiple test cases**

Do not rely on one PRD scenario. Use diverse cases with different levels of difficulty.

**3. Multiple trials**

Repeat evaluations to measure consistency and non-determinism.

**4. Evidence traceability**

Require judges to provide the relevant text or section supporting their scores.

**5. Regression testing**

Run the same dataset against every new model, prompt or agent version.

**6. Cost and latency**

Track evaluation model cost, tokens and execution time.

**7. Critical failures**

Some failures should not be averaged away. For example, fabricated customer evidence or a serious permissions violation may warrant a hard failure.

**8. Human review**

Use human review for high-impact decisions and to recalibrate LLM judges.

**9. Versioning**

Version rubrics, datasets, prompts and models independently.

**10. Transcript inspection**

Read failed and successful execution transcripts to verify that the grader is measuring actual performance.

**11. Stable evaluation environment**

Reset state between trials and ensure evaluations do not share unintended context.

**12. Balanced test cases**

Include positive and negative scenarios so the agent learns when to act and when not to act.

---

# 21. Evals Are Not the Only Way to Evaluate an AI Product

Anthropic emphasises that Evals are one part of a broader evaluation and monitoring strategy.

A holistic understanding should also include:

| Method | Purpose | PM application |
| --- | --- | --- |
| Offline Evals | Controlled tests before release | Test 100 PRD scenarios |
| Production monitoring | Observe actual usage | Track task failures and latency |
| A/B testing | Compare variants with real users | Compare two PM agent experiences |
| User research | Understand actual user experience | Interview PMs using the agent |
| Dogfooding | Internal usage and feedback | Have internal PMs use Friday |
| Human review | Assess complex outputs | Review strategy recommendations |

An agent can score well on offline Evals but still disappoint users because the test dataset does not represent real-world workflows.

Similarly, user satisfaction alone does not establish factual correctness or reliability.

Use these methods together.

---

# 22. Recommended AI PM Evaluation Architecture

For an AI PM product such as Friday, I would use this architecture:

```
                PM EVALUATION PLATFORM
                          |
              +-----------+-----------+
              |                       |
              v                       v
         TEST DATASETS             RUBRICS
              |                       |
              +-----------+-----------+
                          |
                          v
                    AI PM AGENT
                          |
             +------------+------------+
             |            |            |
             v            v            v
           MODEL        TOOLS       CONTEXT
             |            |            |
             +------------+------------+
                          |
                          v
                  EXECUTION TRACE
                          |
             +------------+------------+
             |            |            |
             v            v            v
         CODE GRADER   LLM JUDGE   HUMAN REVIEW
             |            |            |
             +------------+------------+
                          |
                          v
                  SCORE AGGREGATION
                          |
             +------------+------------+
             |                         |
             v                         v
       QUALITY SCORES            REGRESSION
             |                         |
             +------------+------------+
                          |
                          v
                 EVALUATION DASHBOARD
```

## 22.1 What the dashboard should show

| Dashboard section | Metrics |
| --- | --- |
| Overall quality | Total evaluation score |
| Capability performance | PRD, discovery, strategy, analytics scores |
| Reliability | Pass@1, pass^k, task success rate |
| Regression | Performance against previous versions |
| Agent execution | Tool-call success, turns, task completion |
| Efficiency | Token usage, cost per task, latency |
| Quality failures | Failed criteria and critical failures |
| Evidence | Transcript and grader explanations |

---

# 23. Final Mental Model

The most important concepts to remember:

| Component | Responsibility |
| --- | --- |
| AI PM Agent | Performs the Product Management task |
| Test Dataset | Provides scenarios and inputs |
| Rubric | Defines what good performance looks like |
| Grader | Applies evaluation criteria |
| DeepEval | Executes and manages evaluation metrics |
| Evaluation Harness | Runs the complete task and records execution |
| Transcript | Records what happened during execution |
| Outcome Checker | Verifies actual task completion |
| Scoring Engine | Aggregates scores and applies thresholds |
| Evaluation Report | Explains performance and failures |

**The ultimate objective is not merely to check whether the AI produces a correctly formatted PRD. It is to establish whether the AI consistently demonstrates sound Product Management judgement, reasoning, factual accuracy and execution.**

For an AI agent, the evaluation must cover both the quality of its deliverables and whether it actually accomplishes the intended task.

---

# 24. Official References and Further Reading

### Anthropic

- Demystifying Evals for AI Agents: https://www.anthropic.com/research/demystifying-evals-for-ai-agents
- Building Effective Agents: https://www.anthropic.com/engineering/building-effective-agents

### DeepEval

- GitHub: https://github.com/confident-ai/deepeval
- Documentation: https://deepeval.com/docs
- G-Eval: https://deepeval.com/docs/metrics-llm-evals
- Evaluation execution: https://deepeval.com/docs/evaluation-end-to-end-single-turn
- Metrics: https://deepeval.com/docs/metrics-introduction

### Other evaluation frameworks

- OpenAI Evals: https://github.com/openai/evals
- Promptfoo: https://www.promptfoo.dev/
- MLflow: https://mlflow.org/docs/latest/
- NVIDIA NeMo: https://docs.nvidia.com/nemo/

---

## Suggested learning sequence

| Stage | What to learn | Practical exercise |
| --- | --- | --- |
| 1 | Evals, tasks, trials, rubrics | Understand a PRD evaluation |
| 2 | Graders and scoring | Build keyword and structural checks |
| 3 | LLM-as-a-judge | Create a problem-definition rubric |
| 4 | Datasets and test cases | Create 20 PRD scenarios |
| 5 | DeepEval | Execute G-Eval metrics |
| 6 | Agent evaluations | Capture tool calls and execution traces |
| 7 | Reliability | Run multiple trials and measure pass^k |
| 8 | Regression testing | Compare two agent versions |
| 9 | Production evaluation | Combine offline Evals with user research and monitoring |

**Recommended first project:** Build a PRD evaluation suite with 20 realistic scenarios, two deterministic graders and three G-Eval metrics. Then extend it to evaluate the complete AI PM agent workflow.