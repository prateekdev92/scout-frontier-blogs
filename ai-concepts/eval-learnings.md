The biggest takeaway is that **evals should be treated as an engineering discipline for improving production reliability, not just a benchmarking exercise for measuring model accuracy.**

The 15 points translate into 7 strategic learnings:

## **1. Start with failures, not evaluation metrics**

- Analyse 100+ real production traces before deciding what to measure.
- Categorise failures based on recurring patterns rather than defining metrics upfront.
- Prioritise the top 3 failure categories as the first evaluation metrics.

**Learning:** Build evals around actual user pain, not arbitrary benchmarks.

## **2. Build a reliable and continuously evolving test dataset**

- Maintain a versioned golden dataset containing inputs, expected outputs, evaluation rubrics and metadata.
- Include different personas, intents, difficulty levels and edge cases.
- Generate synthetic data using structured combinations rather than generic LLM-generated questions.
- Every production failure should become a new test case.

**Learning:** The quality of the evaluation framework depends heavily on the quality and coverage of its test dataset.

## **3. Prefer deterministic evaluation wherever possible**

Use code-based assertions before introducing LLM judges.

Examples:

- JSON schema validation.
- Required field and format validation.
- Regex and length checks.
- Code execution and SQL validation.
- Business rule validation.

Use LLM-as-a-judge only for subjective dimensions such as relevance, reasoning quality, faithfulness and response usefulness.

**Learning:** Minimise evaluation subjectivity. Use deterministic checks wherever correctness can be objectively established.

## **4. Evaluate every layer independently**

For AI systems, particularly RAG and agentic workflows, evaluating only the final response is insufficient.

| Layer                  | What to evaluate                                                  |
| ---------------------- | ----------------------------------------------------------------- |
| Retrieval              | Recall@K, MRR, nDCG                                               |
| Generation             | Faithfulness, relevance, completeness                             |
| Tool execution         | Tool selection, argument correctness, execution success           |
| Agent trajectory       | Number of steps, tool-call precision/recall, recovery from errors |
| Multi-turn interaction | Goal completion, context retention, turns to resolution           |
| Overall experience     | Task success, latency, cost                                       |

**Learning:** Evaluate the individual components to identify where failures originate instead of treating the AI system as a black box.

## **5. Measure reliability, not just average accuracy**

- Run each test multiple times at actual production temperature.
- Understand the distinction between pass@k (at least one successful run) and pass^k (all runs successful).
- Evaluate multi-turn conversations using simulated users with personas, goals and constraints.
- Measure consistency across repeated executions.

For example, with an 80% independent per-run success rate:

**Probability of succeeding in every run**

# **80%**

Single run

# **32.8%**

All 5 runs (pass^5)

\[ 0.8^5 = 0.32768 \]

**Learning:** Production readiness depends on consistent success, not whether the model can occasionally produce a perfect answer.

## **6. Make evaluation statistically reliable and deployment-ready**

- Validate LLM judges against 100+ human-labelled examples.
- Measure judge TPR and TNR.
- Control position and verbosity bias in pairwise comparisons.
- Use confidence intervals and paired statistical tests before declaring improvements.
- Integrate evaluations into CI/CD.
- Define thresholds per failure category instead of relying on one aggregate score.

**Learning:** Evals should become part of the release process, with measurable quality gates before deployment.

## **7. Close the production feedback loop**

- Run online evaluations on sampled production traffic.
- Use shadow deployments to compare new prompts and models without impacting users.
- Monitor quality drift by failure category.
- Track cost per successful task, token consumption and p50/p95 latency.
- Add every production failure to the golden dataset.

**Learning:** Evaluation is a continuous improvement loop, not a one-time activity.

## **What this means for building an Eval Framework POC**

I'd translate these learnings into the following implementation roadmap.

| Phase                  | Scope                                                       | Expected outcome              |
| ---------------------- | ----------------------------------------------------------- | ----------------------------- |
| P0 – Failure discovery | Analyse 100+ production traces and classify failures        | Top 3 failure categories      |
| P1 – Dataset           | Golden dataset, synthetic data generation, versioning       | Reproducible test suite       |
| P2 – Evaluation engine | Deterministic assertions + LLM judge                        | Automated scoring             |
| P3 – Agent evaluation  | Tool calls, arguments, trajectories, multi-turn simulations | Agent reliability measurement |
| P4 – Reporting         | Accuracy, consistency, latency, cost, confidence intervals  | Evaluation dashboard          |
| P5 – CI/CD integration | Regression testing, quality gates, shadow evaluation        | Continuous evaluation         |

## **My recommendations: 5 principles to take forward**

1. **Failure-driven:** Derive evaluation metrics from real production failures.
2. **Layer-specific:** Evaluate retrieval, generation, tool execution and agent trajectories independently.
3. **Deterministic-first:** Use code-based assertions wherever possible; LLM judges for subjective evaluation.
4. **Reliability-focused:** Measure repeated-run consistency and end-to-end task completion, not just single-run accuracy.
5. **Continuous:** Every production failure feeds the golden dataset, and every model/prompt change triggers regression evaluation.

**One important distinction:** An eval framework should answer three different questions:

- **Quality:** Is the output correct and useful?
- **Reliability:** Does the system produce consistently successful outcomes?
- **Efficiency:** Can it achieve the same outcome with lower cost and latency?

A mature evaluation framework needs all three.