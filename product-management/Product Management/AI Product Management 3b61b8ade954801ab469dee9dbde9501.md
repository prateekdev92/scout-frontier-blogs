# AI Product Management

# Agent Loops & Evals in Product Management

## Mental model

**Agent loop:** a repeatable feedback cycle where an agent observes the current state, takes an action, evaluates the result, and continues until a defined condition is satisfied.

`Observe → Act → Evaluate → Improve → Repeat → Done`

**Eval:** a concrete test case used to determine whether an AI system successfully performs a task.

**Grader:** the mechanism used to evaluate an eval criterion. It can be deterministic, an LLM judge, or a human.

**Pass condition:** the threshold that determines whether the eval passes.

`Eval = Task + Input + Expected behavior + Criteria + Grader + Pass condition`

---

## Where to use agent loops across the PM lifecycle

### 1. Customer feedback intelligence — ⭐⭐⭐⭐⭐

**Loop:** Collect feedback → cluster → evaluate themes → merge/split → compare with previous themes → stop when themes stabilize.

**Use cases:** support tickets, reviews, sales calls, user interviews, NPS feedback.

**Example:** Analyze 1,000 customer tickets, identify emerging product problems, classify by product area/severity, and stop when re-clustering no longer materially changes the themes.

**Why useful:** replaces repetitive synthesis while keeping the PM focused on deciding what to act on.

### 2. PRD hardening — ⭐⭐⭐⭐⭐

**Loop:** Read PRD → find highest-impact ambiguity → resolve from available evidence → update PRD → re-read → repeat.

**Stop:** no material ambiguity remains or maximum iterations reached.

**Example:** Harden a Falcon/rocket PRD until two engineers reading it independently would make the same implementation decisions.

**Why useful:** converts repeated PM ↔ engineering clarification cycles into an automated review loop.

### 3. Product analytics RCA — ⭐⭐⭐⭐⭐

**Loop:** Detect metric anomaly → identify largest contributor → drill down by segment/time/version → form hypothesis → test hypothesis → repeat until sufficiently supported.

**Example:** DAU drops 18% → isolate platform → isolate geography → correlate with release → inspect affected funnel → produce evidence-backed RCA.

**Why useful:** automates dashboard exploration and hypothesis testing.

### 4. Release readiness / ship check — ⭐⭐⭐⭐⭐

**Loop:** Inspect release → check requirements, tests, analytics, feature flags, documentation, monitoring, rollback → fix or flag gaps → re-check.

**Stop:** all mandatory release criteria pass.

**Why useful:** prevents releases with missing operational or product readiness items.

### 5. Competitive intelligence — ⭐⭐⭐⭐⭐

**Loop:** Observe competitor sources → compare with previous snapshot → detect changes → verify evidence → classify → assess impact → store/update intelligence.

**Example:** Monitor competitor pricing, product pages, changelogs and announcements; report only material customer-visible changes.

**Why useful:** turns manual recurring research into continuous change detection.

### 6. Bug / incident investigation — ⭐⭐⭐⭐

**Loop:** Observe symptom → generate hypothesis → inspect logs/code/data → test hypothesis → reject or strengthen → repeat.

**Stop:** root cause has sufficient evidence or human escalation is required.

**Why useful:** mirrors how an experienced engineer investigates rather than generating a one-shot guess.

### 7. Experiment analysis — ⭐⭐⭐⭐

**Loop:** Analyze experiment → identify anomalies → segment results → test explanations → assess statistical/business significance → produce recommendation.

**Why useful:** reduces repetitive post-experiment analysis and forces evidence-backed conclusions.

### 8. Feature adoption / friction investigation — ⭐⭐⭐⭐

**Loop:** Monitor adoption → identify weak segment → inspect funnel/usage → correlate with feedback → identify friction → recommend/test intervention.

**Why useful:** turns adoption monitoring into continuous diagnosis.

### 9. User research synthesis — ⭐⭐⭐⭐

**Loop:** Ingest interviews → extract evidence → cluster themes → compare against prior research → identify contradictions/new themes → refine synthesis.

**Stop:** themes are sufficiently stable or evidence is insufficient.

**Why useful:** handles high-volume qualitative research while preserving evidence links.

### 10. AI feature evaluation — ⭐⭐⭐⭐

**Loop:** Run representative user tasks → grade outputs/tool traces → identify failures → improve prompt/context/tooling → rerun evals.

**Example:** Evaluate Friday retrieval for recall, precision, grounding, citation correctness, permission adherence, latency and cost.

**Why useful:** makes AI quality measurable rather than dependent on subjective spot checks.

### 11. AI prompt / agent improvement — ⭐⭐⭐⭐

**Loop:** Run task → evaluate output → identify failure mode → modify prompt/context/tool strategy → rerun → keep better version.

**Why useful:** converts prompt improvement into an empirical optimization process.

### 12. Documentation freshness — ⭐⭐⭐

**Loop:** Compare documentation with current source/code/product state → detect mismatch → update → verify again.

**Why useful:** reduces stale internal documentation.

### 13. Roadmap / backlog hygiene — ⭐⭐⭐

**Loop:** Inspect roadmap → detect stale/duplicate/blocked items → check dependencies and strategy alignment → recommend changes → re-check.

**Why useful:** automates recurring backlog hygiene without delegating the final prioritization judgment.

### 14. Product strategy red-team — ⭐⭐⭐

**Loop:** Read strategy → identify assumptions → attack assumptions with evidence → revise → red-team again.

**Stop:** no material unsupported assumption remains or unresolved strategic decisions are escalated.

**Why useful:** provides repeatable challenge before executive review.

### 15. Prioritization support — ⭐⭐⭐

**Loop:** Collect candidate initiatives → apply strategy/customer/business/technical constraints → identify conflicts → explain trade-offs → produce ranked recommendation.

**Important:** evaluate the decision process and evidence use; keep final strategic judgment with the PM.

---

# PM Eval Use Cases

## 1. PRD quality eval

**Task:** Determine whether a PRD is implementation-ready.

**Evaluation criteria:** problem clarity, user clarity, scope clarity, requirement completeness, acceptance criteria, edge cases, error states, dependencies, metrics, internal consistency.

**Graders:** checklist/rule-based checks + LLM judge + human review for unresolved product decisions.

**Pass condition:** no P0/P1 ambiguity, critical requirements have acceptance criteria, no scope expansion, and seeded material ambiguities are identified above the required recall threshold.

## 2. Customer feedback synthesis eval

**Criteria:** theme accuracy, evidence coverage, severity accuracy, frequency accuracy, contradiction handling, hallucination rate.

**Pass condition:** every material theme is grounded in source feedback and no material customer statement is invented.

## 3. Product analytics RCA eval

**Criteria:** root-cause accuracy, evidence correctness, segment correctness, time correlation, alternative-hypothesis coverage, actionability.

**Graders:** deterministic data checks + LLM judge/human calibration.

## 4. Retrieval / enterprise AI eval

**Criteria:** retrieval recall, retrieval precision, permission correctness, citation correctness, grounding, task completion.

**Hard failure:** any unauthorized document or data exposure.

## 5. Agent tool-use eval

**Criteria:** correct tool selected, correct parameters, correct sequence, successful state change, permission adherence, unnecessary tool calls.

**Best grader:** deterministic whenever the expected tool call or resulting system state is known.

## 6. Competitive intelligence eval

**Criteria:** material-change detection, false-positive rate, evidence correctness, classification accuracy, impact assessment.

## 7. User research eval

**Criteria:** evidence coverage, theme coherence, frequency accuracy, contradiction handling, source grounding.

## 8. Prioritization / strategy eval

**Criteria:** strategy alignment, evidence usage, constraint adherence, trade-off explanation, assumption identification.

**Important:** do not evaluate only whether the final priority matches a human's preference; evaluate whether the reasoning follows the stated decision framework.

---

# Standard PM Eval Template

## EVAL-XXX — [Name]

**Task:** What is the agent being asked to do?

**Input:** What context/data does the agent receive?

**Expected behavior:** What should a good agent do?

**Must:** What must always happen?

**Must not:** What must never happen?

**Evaluation criteria:** What dimensions are being judged?

**Grader:** How is each criterion measured?

- Deterministic grader — use when correctness can be computed or checked against system state.
- Reference-set grader — use when there is a known expected answer/set.
- LLM judge — use for semantic quality where deterministic checking is insufficient.
- Human grader — use for high-stakes, strategic or genuinely subjective judgment.

**Pass condition:** What threshold qualifies as success?

**Failure severity:** P0 / P1 / P2 / P3 based on business/user impact.

**Ground truth / evidence:** What source or reference is used to determine correctness?

**Edge cases:** What unusual or adversarial situations should be tested?

**Escalation:** When should the agent stop and ask a human?

---

# How Evals Drive an Agent Loop

```
Task
  ↓
Agent
  ↓
Action / Output
  ↓
Evaluation criteria
  ↓
Graders
  ↓
Pass condition
  ↓
PASS ─────────→ Done
  │
  └─ FAIL ────→ Agent improves
                    ↓
                  Re-eval
```

The PM's job is not to write an arbitrary score such as “Is this good?” The PM defines **what success means**, identifies failure modes, chooses the appropriate grading mechanism, and sets the threshold at which the agent is allowed to stop.

## Practical rule

**Use Chat when the loop is primarily thinking; use Cowork/agent runtime when the loop needs to inspect and modify a workspace or repeatedly use tools.**

**Use an agent loop when the work is:** repeatable + feedback-driven + has a meaningful definition of done.

**Do not automate the loop when:** the task is one-shot, the quality bar cannot be defined, the check costs as much as the work, or the core decision is strategic judgment that has not been encoded.

## PM mental model

**Product goal → desired behavior → failure modes → eval criteria → graders → pass condition → agent loop → production outcome.**