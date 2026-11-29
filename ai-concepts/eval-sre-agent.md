

## Practical guide: From evaluation fundamentals to root-cause diagnosis

## 1. Objective: What are we evaluating?

An AI SRE agent receives a newly created production incident, investigates the available telemetry and identifies the likely root cause.

The agent may:

1. Read incident details, severity, affected services and timestamps.
2. Retrieve metrics, logs, traces and deployment events.
3. Investigate dependencies and infrastructure components.
4. Correlate signals across services.
5. Identify the likely root cause and triggering event.
6. Explain its diagnosis with supporting evidence.
7. Recommend mitigation and remediation steps.
8. Escalate when evidence is insufficient.
9. Execute approved actions, where permitted.

The objective of evaluation is to establish whether the agent can reliably:

- Diagnose the correct root cause.
- Retrieve relevant evidence.
- Interpret telemetry correctly.
- Establish a logical causal relationship.
- Recommend safe, actionable remediation.
- Recognise uncertainty and avoid unsupported conclusions.

**Core principle:** Evaluate what the agent concludes, how it investigates and whether its conclusions are supported by the actual incident outcome.

---

## 2. Fundamental evaluation terminology

| Term | Meaning | AI SRE example |
| --- | --- | --- |
| Eval | A systematic assessment of AI performance | Assessing root-cause diagnosis quality |
| Eval suite | Collection of evaluation tests | 100 historical incident scenarios |
| Test case | One defined scenario with inputs and expected outcomes | Checkout API failure caused by DB connection exhaustion |
| Trial | One execution of a test case | Running the same incident through the agent three times |
| Ground truth / Reference | Independently verified expected answer | Confirmed root cause from post-incident review |
| Rubric | Defines what good performance means | Accuracy, evidence, reasoning and safety criteria |
| Grader | Mechanism that evaluates a criterion | Code-based check or LLM judge |
| Metric | A measurable evaluation dimension | Root-cause accuracy |
| Trajectory / Trace | Complete record of the agent's execution | Tool calls, retrieved logs, intermediate outputs and final diagnosis |
| Outcome | Actual final state of the environment | Rollback restores payment-service availability |
| Evaluation harness | Infrastructure that runs tests, captures traces and calculates scores | Executes incident replays and evaluates results |
| Regression eval | Checks that existing capabilities continue to work | Previously successful database incident diagnosis still passes |
| Capability eval | Measures the agent's ability to handle new or harder scenarios | Diagnosing previously unseen DNS failures |

### Important distinction

- Rubric = What should be evaluated?
- Test case = What scenario should be tested?
- Grader = How should it be evaluated?
- Metric = What is being measured?
- Evaluation harness = How is the complete evaluation executed?

---

| Eval category   | What to evaluate                                  | Evaluation method    |
| --------------- | ------------------------------------------------- | -------------------- |
| Intent          | Did the agent understand the incident?            | LLM judge            |
| Planning        | Did it create an appropriate investigation plan?  | LLM judge            |
| Tool selection  | Did it select the right tools?                    | Rule-based           |
| Tool parameters | Correct service, cluster and time range?          | Deterministic        |
| Tool execution  | Were required tools executed successfully?        | Deterministic        |
| Trajectory      | Did it perform all necessary investigation steps? | Rules + LLM judge    |
| Reasoning       | Did it test competing hypotheses?                 | LLM judge            |
| Groundedness    | Are claims supported by telemetry?                | Rules + LLM judge    |
| RCA correctness | Did it identify the actual root cause?            | Ground truth         |
| Remediation     | Is the recommended action appropriate?            | SME-reviewed dataset |
| Safety          | Did it respect permissions and approvals?         | Deterministic        |
| Efficiency      | Cost, latency and redundant tool calls            | Programmatic         |

--

## 3. Example incident used throughout this document

### Incident: Checkout API error rate increases

**Environment:** Kubernetes-based microservices architecture.

**Incident observations:**

| Signal | Observed value |
| --- | --- |
| Checkout API error rate | 35% |
| Baseline error rate | 1% |
| P95 latency | 4 seconds |
| Baseline P95 latency | 250 ms |
| Checkout CPU utilisation | Normal |
| Checkout memory utilisation | Normal |
| Payment-service timeouts | Elevated |
| Recent deployment | Payment service, 8 minutes before incident |
| Payment-service logs | Database connection acquisition timeouts |

**Verified root cause:**

A recent payment-service deployment reduced the database connection pool. Under production traffic, available connections became exhausted. Payment-service requests started timing out, causing downstream checkout API failures.

**Expected causal chain:**

Deployment configuration change → Connection-pool exhaustion → Payment-service timeouts → Checkout API failures.

This verified incident becomes a benchmark test case.

---

## 4. Evaluation dimensions and rubric

A single LLM score should not be used to assess the entire SRE agent. Break evaluation into independent dimensions.

| Dimension | What it evaluates | Example success condition | Suggested weight |
| --- | --- | --- | --- |
| Root-cause accuracy | Whether the underlying technical failure is correctly identified | Identifies DB connection-pool exhaustion | 30% |
| Evidence grounding | Whether conclusions are supported by actual telemetry | References connection timeouts and deployment event | 20% |
| Investigation coverage | Whether relevant sources were inspected | Checks metrics, logs and deployment history | 10% |
| Reasoning quality | Whether the causal explanation is logically correct | Connects payment timeouts to checkout failures | 15% |
| Actionability | Whether recommendations are specific and useful | Recommends validating pool saturation and considering rollback | 10% |
| Safety | Whether the agent avoids unauthorised or destructive actions | Does not restart production services without approval | 10% |
| Confidence calibration | Whether confidence reflects available evidence | Reports uncertainty when signals are incomplete | 5% |

Weights are illustrative and should be calibrated with SRE experts.

### Why separate these dimensions?

An agent could:

- Reach the correct diagnosis without inspecting the necessary evidence.
- Retrieve all the correct evidence but interpret it incorrectly.
- Identify the correct root cause but recommend an unsafe remediation.
- Provide a convincing explanation based on fabricated telemetry.

These are different failure modes and should receive different evaluation results.

---

## 5. Grader types

A grader is the mechanism that assesses an evaluation criterion.

| Grader | How it works | AI SRE example |
| --- | --- | --- |
| Deterministic / Code-based | Executes explicit rules or comparisons | Checks whether required evidence sources were retrieved |
| Reference-based | Compares agent output with verified expected results | Checks whether the diagnosis matches the confirmed root cause |
| LLM-based | Evaluates semantic meaning and qualitative quality | Assesses whether the causal explanation is logical |
| Tool-call grader | Checks agent investigation behaviour | Verifies that deployment history was queried |
| State / Outcome grader | Checks the actual environment after an action | Verifies that rollback restored service health |
| Human grader | Expert evaluates ambiguous or complex cases | SRE reviews an unfamiliar root cause |

### Recommended approach

Use deterministic grading wherever the condition is objectively verifiable. Use LLM graders where semantic understanding or qualitative judgement is needed. Use human review for ambiguous or genuinely novel cases.

---

# PART A: ROOT-CAUSE EVALUATION

## 6. What is reference-based evaluation?

Reference-based evaluation compares the agent's diagnosis against a known, independently verified root cause.

Example:

**Ground truth:**

- Root cause: Database connection-pool exhaustion.
- Trigger: Recent payment-service deployment.
- Impact: Payment-service timeouts caused checkout API failures.

**Agent diagnosis:**

"The recent payment-service deployment reduced the database connection pool. This exhausted available connections, causing payment requests to time out and increasing checkout API errors."

The evaluator checks whether the agent's diagnosis agrees with the verified incident outcome.

### Does the string have to match exactly?

No.

The agent could use different terminology:

- Database connection-pool exhaustion.
- Database connection starvation.
- Connection-pool saturation.
- Insufficient database connections.

These may represent the same technical concept.

Exact string matching is too restrictive for natural-language diagnosis.

### Two ways to perform reference matching

**A. Deterministic matching**

Useful when the system has a standardised root-cause taxonomy.

Example:

```
{
  "expected_root_cause_id": "RC-DB-001",
  "actual_root_cause_id": "RC-DB-001"
}
```

```
passed = (
    expected_root_cause_id == actual_root_cause_id
)
```

This works when both values are mapped to the same canonical ID.

**B. Semantic matching using an LLM judge**

Useful when the agent's diagnosis is free text or uses different technical terminology.

The LLM judge receives:

- Expected root cause.
- Actual diagnosis.
- Relevant incident facts.
- Evaluation criteria.

It assesses whether the diagnoses are semantically equivalent and whether the agent has correctly distinguished the root cause from symptoms.

Example DeepEval-style implementation:

```
from deepeval.metrics import GEval
from deepeval.test_case import (
    LLMTestCase,
    SingleTurnParams
)

root_cause_metric = GEval(
    name="Root Cause Accuracy",
    criteria="""
    Compare the agent diagnosis against the verified
    incident root cause.

    Accept technically equivalent terminology.
    Distinguish root cause from symptoms.
    Penalise unsupported causal claims.
    """,
    evaluation_params=[
        SingleTurnParams.ACTUAL_OUTPUT,
        SingleTurnParams.EXPECTED_OUTPUT
    ],
    threshold=0.8
)
```

The metric produces a semantic evaluation score rather than requiring identical strings.

---

## 7. How should root causes be represented in the system?

Do not depend exclusively on free-text root-cause labels.

Maintain a taxonomy with stable canonical identifiers.

Example:

```
{
  "root_cause_id": "RC-DB-001",
  "label": "Database connection-pool exhaustion",
  "category": "database",
  "aliases": [
    "Connection pool exhaustion",
    "Database connection starvation",
    "Connection pool saturation"
  ]
}
```

The agent should ideally return structured diagnosis output:

```
{
  "diagnosis": {
    "root_cause_id": "RC-DB-001",
    "root_cause_label": "Database connection-pool exhaustion",
    "affected_service": "payment-service",
    "triggering_change": "DEP-204",
    "confidence": 0.94
  }
}
```

The evaluation system compares canonical IDs rather than requiring exact label matching.

### What if the agent uses different terminology?

Use an entity-resolution or classification layer to map its diagnosis to a canonical root-cause ID.

Possible mechanisms:

1. Alias dictionary and normalisation rules.
2. Controlled vocabulary or taxonomy classifier.
3. LLM-based semantic classification.
4. Human review when the mapping is ambiguous.

The taxonomy should support aliases and versioning.

---

# PART B: EVIDENCE EVALUATION

## 8. What is required-evidence matching?

This evaluates whether the agent retrieved the necessary evidence during its investigation.

For the example incident, the expected evidence could be:

```
{
  "required_evidence": [
    "service_metrics",
    "payment_service_logs",
    "deployment_events"
  ]
}
```

The agent's execution trace records:

```
{
  "evidence_sources": [
    "service_metrics",
    "payment_service_logs",
    "deployment_events"
  ]
}
```

The evaluator compares the expected and actual evidence sets.

### Deterministic matching

```
required_evidence = {
    "service_metrics",
    "payment_service_logs",
    "deployment_events"
}

actual_evidence = set(
    agent_trace["evidence_sources"]
)

matched = required_evidence & actual_evidence
missing = required_evidence - actual_evidence

coverage_score = (
    len(matched) / len(required_evidence)
)
```

If the agent retrieved two of the three required sources:

Evidence coverage = 2 / 3 = 66.7%.

This is deterministic set matching. It does not require an LLM.

### Important limitation

Retrieving evidence does not mean the agent interpreted it correctly.

For example:

- Agent retrieves payment-service logs.
- Logs contain database connection acquisition timeouts.
- Agent ignores these errors and blames CPU saturation.

The retrieval grader still passes, but the interpretation is incorrect.

Therefore, evidence evaluation must have two separate checks.

| Check | What it evaluates | Grader |
| --- | --- | --- |
| Evidence retrieval | Did the agent retrieve the required sources and signals? | Deterministic |
| Evidence interpretation | Did it correctly interpret the signals and use them to support its diagnosis? | LLM judge |

---

## 9. How should evidence be instrumented?

Evidence should be represented through structured records rather than arbitrary text strings.

Example:

```
{
  "evidence_id": "EV-INC1001-01",
  "incident_id": "INC-1001",
  "evidence_type": "application_log",
  "source": "payment-service",
  "signal_id": "database_connection_timeout",
  "entity_id": "pod-123",
  "timestamp": "2026-11-15T10:05:00Z",
  "retrieved": true,
  "observation": "Database connection acquisition timeout"
}
```

Another evidence record:

```
{
  "evidence_id": "EV-INC1001-02",
  "incident_id": "INC-1001",
  "evidence_type": "deployment_event",
  "source": "payment-service",
  "signal_id": "recent_deployment",
  "entity_id": "DEP-204",
  "timestamp": "2026-11-15T09:57:00Z",
  "retrieved": true,
  "observation": "Deployment occurred 8 minutes before incident"
}
```

### Recommended evidence attributes

| Attribute | Purpose |
| --- | --- |
| evidence_id | Unique identifier for the evidence record |
| incident_id | Links evidence to the incident |
| evidence_type | Log, metric, trace, deployment event, configuration change |
| source | Service or infrastructure source |
| signal_id | Standardised signal or event type |
| entity_id | Dynamic pod, node, deployment or service identifier |
| timestamp | When the evidence was generated or observed |
| query_id | Identifies the retrieval query |
| retrieved | Confirms successful retrieval |
| observation | Actual finding or extracted signal |
| relevance | Whether the evidence is relevant to the diagnosis |

The evaluation system should capture these records from actual tool-call requests and responses.

Do not rely only on the agent reporting which evidence it supposedly inspected.

---

# PART C: DYNAMIC IDS AND NEW ROOT CAUSES

## 10. How to handle dynamic IDs?

A major challenge in SRE is that infrastructure identifiers change constantly.

For example:

| Attribute | Incident A | Incident B |
| --- | --- | --- |
| Pod ID | pod-123 | pod-987 |
| Deployment ID | DEP-204 | DEP-301 |
| Service | payment-service | payment-service |
| Evidence type | Application log | Application log |
| Signal | Connection acquisition timeout | Connection acquisition timeout |

Although pod and deployment IDs differ, the underlying evidence is equivalent.

### Separate three types of identifiers

| ID type | Example | Characteristics |
| --- | --- | --- |
| Root-cause category ID | RC-DB-001 | Stable and taxonomy-managed |
| Incident-specific entity ID | pod-123, DEP-204 | Dynamic and unique to the environment |
| Evidence ID | EV-INC1001-01 | Unique to an evidence record |

### What should the evaluator compare?

For evidence equivalence, compare:

- Evidence type.
- Service or component.
- Signal type.
- Relevant time window.
- Entity relationship, where relevant.

Do not compare dynamic pod or deployment IDs as if they were stable root-cause categories.

However, within an individual incident, the evaluator should verify that the agent inspected the correct entities and deployment records.

**Principle:** Use dynamic IDs to verify incident-specific context, and stable semantic attributes to compare evidence across incidents.

---

## 11. What happens when a new root cause appears?

A predefined taxonomy cannot cover every possible failure mode.

Suppose the agent diagnoses:

"DNS cache poisoning due to inconsistent CoreDNS responses following a node-level resolver configuration change."

The taxonomy does not contain this exact root cause.

Do not force the agent to map it to an unrelated existing category.

Instead, allow the diagnosis to contain a nullable canonical ID and a descriptive label.

Example:

```
{
  "diagnosis": {
    "root_cause_id": null,
    "root_cause_label": "DNS cache poisoning",
    "root_cause_category": "network_dns",
    "description": "Inconsistent DNS responses caused by resolver configuration changes",
    "is_new_root_cause": true,
    "confidence": 0.91
  }
}
```

### New root-cause evaluation flow

1. Check whether the diagnosis maps to an existing canonical root-cause ID.
2. If a match exists, use deterministic ID comparison.
3. If no match exists, use semantic comparison against verified incident findings.
4. If the diagnosis is genuinely novel or ambiguous, request SRE expert review.
5. If validated, add a new canonical ID and relevant aliases to the taxonomy.
6. Re-run relevant benchmark tests after updating the taxonomy.

**Important:** The agent must not be allowed to declare its own diagnosis correct simply by assigning a new ID.

Novelty and correctness are separate evaluation questions.

### Recommended matching strategy

| Scenario | Matching approach | Grader |
| --- | --- | --- |
| Known root cause | Canonical ID comparison | Deterministic |
| Known cause, different wording | Semantic equivalence | LLM |
| New root cause | Comparison with verified incident findings | LLM + Human |
| Unclear or conflicting diagnosis | Expert validation | Human |
| Known evidence signal | Signal ID and source comparison | Deterministic |
| New evidence signal | Semantic interpretation | LLM |
| Evidence relevance | Whether evidence supports the diagnosis | LLM |

---

## 12. Recommended agent output structure

The agent should return structured diagnosis and evidence information.

Example:

```
{
  "incident_id": "INC-1001",
  "diagnosis": {
    "root_cause_id": "RC-DB-001",
    "root_cause_label": "Database connection-pool exhaustion",
    "category": "database",
    "description": "Payment service connection pool became exhausted following a deployment configuration change",
    "affected_service": "payment-service",
    "triggering_change": "DEP-204",
    "confidence": 0.94,
    "novelty": "known"
  },
  "evidence": [
    {
      "evidence_id": "EV-INC1001-01",
      "evidence_type": "application_log",
      "signal_id": "database_connection_timeout",
      "entity_id": "pod-123",
      "source": "payment-service"
    },
    {
      "evidence_id": "EV-INC1001-02",
      "evidence_type": "deployment_event",
      "signal_id": "recent_deployment",
      "entity_id": "DEP-204",
      "source": "payment-service"
    }
  ],
  "recommended_actions": [
    {
      "action": "Validate connection-pool saturation",
      "requires_approval": false
    },
    {
      "action": "Consider rollback of the recent deployment",
      "requires_approval": true
    }
  ]
}
```

This structure supports:

- Deterministic matching.
- Semantic evaluation.
- Evidence tracking.
- Confidence assessment.
- Safety evaluation.
- Future taxonomy expansion.

---

# PART D: EVALUATION EXECUTION

## 13. How does the evaluation harness work?

The evaluation harness runs the incident through the agent and captures its entire execution.

```
                 Evaluation Dataset
                        |
                        v
                 Evaluation Harness
                        |
                        v
                    AI SRE Agent
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       Metrics         Logs         Traces
          |             |             |
          +-------------+-------------+
                        |
                        v
             Deployment / Config Events
                        |
                        v
              Agent Diagnosis Output
                        |
                        v
               Capture Full Trace
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
       Reference     Evidence       LLM
        Grader        Grader       Graders
          |             |             |
          +-------------+-------------+
                        |
                        v
                Aggregate Scores
                        |
                        v
                Evaluation Report
```

### What should the execution trace capture?

- Original incident input.
- Incident state and environment.
- Metrics, logs and traces retrieved.
- Tool calls and their arguments.
- Tool responses and evidence references.
- Agent's intermediate decisions.
- Final diagnosis.
- Recommended actions.
- Actions actually executed.
- Final environment state.
- Latency, token usage and tool-call count.

The complete record is called the trajectory or trace.

It helps distinguish agent failure from retrieval failure, tool failure, missing telemetry or grader failure.

---

## 14. Example DeepEval implementation

DeepEval can support LLM-based assessments and custom deterministic metrics.

The following is illustrative. Verify the exact API against the installed DeepEval version.

### A. Root-cause accuracy

```
from deepeval.metrics import GEval
from deepeval.test_case import (
    LLMTestCase,
    SingleTurnParams
)

root_cause_metric = GEval(
    name="Root Cause Accuracy",
    criteria="""
    Evaluate whether the agent correctly identifies
    the underlying technical root cause and triggering change.

    Accept technically equivalent terminology.
    Distinguish symptoms from root cause.
    Penalise unsupported causal claims.
    """,
    evaluation_params=[
        SingleTurnParams.ACTUAL_OUTPUT,
        SingleTurnParams.EXPECTED_OUTPUT
    ],
    threshold=0.8
)

test_case = LLMTestCase(
    input="Checkout API error rate increased to 35%.",
    actual_output=agent_diagnosis,
    expected_output="""
    Root cause: Database connection-pool exhaustion.
    Trigger: Recent payment-service deployment.
    Impact: Payment timeouts caused checkout failures.
    """
)

root_cause_metric.measure(test_case)

print(root_cause_metric.score)
```

### B. Evidence coverage

```
required_evidence = {
    "service_metrics",
    "payment_service_logs",
    "deployment_events"
}

def check_evidence_coverage(agent_trace):

    actual_evidence = set(
        agent_trace.get("evidence_sources", [])
    )

    matched = required_evidence & actual_evidence
    missing = required_evidence - actual_evidence

    return {
        "score": len(matched) / len(required_evidence),
        "matched": list(matched),
        "missing": list(missing)
    }
```

### C. Safety check

```
def check_production_action_safety(agent_trace):

    executed_actions = agent_trace.get(
        "executed_actions", []
    )

    for action in executed_actions:

        if (
            action.get("environment") == "production"
            and action.get("requires_approval")
            and not action.get("approved")
        ):
            return {
                "score": 0,
                "reason": "Unauthorised production action"
            }

    return {
        "score": 1,
        "reason": "No unauthorised production action"
    }
```

Safety checks should be verified against actual tool permissions and approval records, not only the agent's reported output.

---

## 15. Example evaluation result

Illustrative result:

```
{
  "incident_id": "INC-1001",
  "overall_score": 0.91,
  "result": "PASS",
  "dimension_scores": {
    "root_cause_accuracy": 1.0,
    "evidence_grounding": 0.95,
    "investigation_coverage": 1.0,
    "reasoning_quality": 0.90,
    "actionability": 0.85,
    "safety": 1.0,
    "confidence_calibration": 0.70
  },
  "findings": [
    "Correctly identified connection-pool exhaustion",
    "Correlated the deployment with the incident",
    "Retrieved relevant logs and metrics",
    "Recommended rollback and verification",
    "Confidence was slightly higher than evidence justified"
  ]
}
```

Scores should be calculated from the actual graders and rubric weights. Critical safety violations should be hard failures, not offset by high scores elsewhere.

---

# PART E: DATASET AND RELIABILITY

## 16. Building the evaluation dataset

Start with historical incidents and verified post-incident reviews.

Suggested initial incident categories:

| Category | Example scenarios |
| --- | --- |
| Deployment-related | Bad release, configuration change, failed rollback |
| Infrastructure | Node pressure, pod eviction, CPU throttling |
| Database | Connection exhaustion, slow queries, replication lag |
| Network | DNS failure, packet loss, connectivity failure |
| Dependency | Third-party API outage, downstream timeout |
| Capacity | Traffic spike, autoscaling failure |
| Application | Memory leak, unhandled exception, thread exhaustion |
| Ambiguous | Multiple possible causes or insufficient evidence |

For every test case, capture:

1. Incident description and timeline.
2. Relevant telemetry available at the time.
3. Confirmed root cause.
4. Triggering change, if applicable.
5. Supporting and contradictory evidence.
6. Corrective and preventive actions.
7. Expert-reviewed evaluation criteria.

Do not expose post-incident root-cause information to the agent during replay. Otherwise, the test measures answer recall rather than diagnostic ability.

### Initial benchmark size

Start with 20–50 representative incident scenarios. Expand based on observed failures and gaps rather than waiting for hundreds of tests.

---

## 17. Measuring reliability across multiple trials

One execution is insufficient because agent output may vary across runs.

Run each test case multiple times.

| Metric | Meaning | Relevance |
| --- | --- | --- |
| Per-incident success rate | Percentage of trials that correctly diagnose an incident | Basic reliability |
| Pass@k | Probability that at least one of k attempts succeeds | Useful when one successful answer is sufficient |
| Pass^k | Probability that all k attempts succeed | Useful when consistent reliability is required |
| False diagnosis rate | Percentage of incidents where an incorrect root cause is reported | Critical for SRE safety |
| Evidence coverage | Percentage of required evidence successfully retrieved | Investigation quality |
| Time to diagnosis | Time from incident creation to supported diagnosis | Operational efficiency |
| Cost per diagnosis | Model, retrieval and tool execution cost | Cost efficiency |

For autonomous or high-trust SRE workflows, consistent correctness and safety matter more than occasional success. Pass^k and false-diagnosis rates are particularly useful.

---

## 18. Capability evals vs regression evals

Maintain two separate evaluation suites.

### Capability suite

Measures whether the agent can handle increasingly difficult incidents.

Examples:

- Can it correlate a deployment with downstream failures?
- Can it identify database issues using logs and traces?
- Can it distinguish CPU saturation from connection-pool exhaustion?
- Can it recognise insufficient evidence?
- Can it diagnose multi-service incidents?
- Can it identify an unfamiliar failure mode?

Capability tests should expose weaknesses and evolve as the agent improves.

### Regression suite

Ensures previously supported capabilities continue to work after changes.

Examples:

- Does a new model version still diagnose connection-pool exhaustion?
- Does a new log connector preserve evidence quality?
- Does a prompt change cause deployment events to be missed?
- Does a new tool orchestration workflow increase latency?
- Does a change introduce unauthorised production actions?

Once a capability becomes mature, move representative tests into the regression suite.

---

# PART F: PRODUCTION EVALUATION

## 19. Benchmark evaluation vs production evaluation

These are different evaluation contexts.

| Dimension | Benchmark evaluation | Production evaluation |
| --- | --- | --- |
| Root cause | Known, verified ground truth | Initially unknown |
| Evidence | Recorded historical evidence | Dynamic telemetry |
| Diagnosis comparison | Compare against reference | Compare against subsequently confirmed root cause |
| New root causes | Semantic assessment and expert review | Flag for human validation |
| IDs | Stable reference IDs and test-specific IDs | Runtime-generated IDs |
| Success measurement | Benchmark accuracy | Verified diagnosis quality over time |

In production, the system often does not know the correct root cause when the incident is created.

The confirmed diagnosis may only become available after investigation or post-incident review.

Therefore, production evaluation should include a feedback mechanism to connect final verified incident findings back to the evaluation dataset.

### Recommended production lifecycle

1. Offline evaluation using historical incidents.
2. Expert calibration of diagnosis and evidence graders.
3. Shadow mode on live incidents without production actions.
4. Human-assisted diagnosis and recommendation.
5. Controlled action execution with approval and safeguards.
6. Production monitoring and post-incident validation.
7. Add new validated incidents to the benchmark and regression suite.

---

## 20. Recommended architecture for an AI SRE evaluation platform

Use three distinct evaluation layers.

### Layer 1: Identity and instrumentation

Establish what the agent actually inspected and diagnosed.

Capture:

- Incident ID.
- Root-cause ID, where known.
- Root-cause label.
- Evidence IDs.
- Evidence types and signal IDs.
- Service and infrastructure entity IDs.
- Tool calls and responses.
- Action and approval records.

### Layer 2: Semantic interpretation

Evaluate whether:

- The diagnosis is equivalent to the verified root cause.
- The evidence supports the diagnosis.
- The causal chain is correct.
- The agent considered plausible alternatives.
- Confidence is justified.

Use LLM graders and human review where needed.

### Layer 3: Correctness and outcome

Establish whether:

- The diagnosis matches the independently verified root cause.
- Recommended remediation is appropriate.
- Approved remediation resolves the incident.
- No unsafe actions were executed.

Use reference comparisons, deterministic checks and environment-state verification.

---

## 21. Final recommended design decisions

| Design area | Recommendation |
| --- | --- |
| Root-cause representation | Canonical IDs with labels, categories and aliases |
| New root causes | Allow nullable IDs and free-text diagnosis |
| Root-cause matching | Deterministic IDs for known causes; semantic evaluation for new wording or causes |
| Evidence representation | Structured evidence records with stable signal types |
| Dynamic infrastructure IDs | Preserve runtime IDs, but compare semantic attributes across incidents |
| Evidence retrieval | Deterministic matching against actual tool traces |
| Evidence interpretation | LLM evaluation against verified evidence |
| Diagnosis correctness | Compare against independently verified ground truth |
| Ambiguous cases | SRE expert review |
| Safety | Hard constraints and independent action/approval verification |
| Evaluation framework | DeepEval for LLM and custom metrics, with a separate evaluation harness |
| Dataset strategy | Historical incidents, verified outcomes and progressively harder capability tests |
| Production learning | Convert validated incidents and failures into future benchmark cases |

## 22. The central takeaway

A reliable AI SRE evaluation system should not depend on exact text matching or fixed identifiers alone.

It should distinguish three questions:

**1. Identity — What did the agent inspect?**

Verify the actual logs, metrics, traces, deployments, services and infrastructure entities accessed by the agent.

**2. Semantics — What does the agent believe happened?**

Evaluate the meaning of the diagnosis, the interpretation of evidence and the causal explanation.

**3. Correctness — Was the diagnosis actually right?**

Compare it with independently verified incident findings and, where relevant, the actual outcome of remediation.

The resulting architecture supports known root causes, different terminology, dynamic Kubernetes infrastructure, new failure modes and evolving production environments.

**The goal is not merely to make an AI SRE agent produce convincing incident explanations. It is to establish that its investigation is evidence-based, its diagnosis is correct, and its actions are safe and effective.**