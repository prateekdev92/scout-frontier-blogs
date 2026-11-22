## **An overview of approaches for understanding AI agent performance**

Method: **Automated evals**  
*Running tests programmatically without real users*

*Pros*

- Faster iteration
- Fully reproducible
- No user impact
- Can run on every commit
- Tests scenarios at scale without requiring a prod deployment

Cons

- Requires more up-front investment to build
- Requires ongoing maintenance as product and model evolves to avoid drift
- Can create false confidence if it doesn’t match real usage patterns



**Production monitoring**

*Tracking metrics and errors in live systems*

- Reveals real user behavior at scale
- Catches issues that synthetic evals miss
- Provides ground truth on how agents actually perform

- Reactive; problems reach users before you know about them
- Signals can be noisy
- Requires investment in instrumentation
- Lacks ground truth for grading



**A/B testing**

*Comparing variants with real user traffic*

- Measures actual user outcomes (retention, task completion)
- Controls for confounds
- Scalable and systematic

- Slow; days or weeks to reach significance and requires sufficient traffic
- Only tests changes you deploy
- Less signal on the underlying “why” for changes in metrics without being able to thoroughly review the transcripts



**User feedback**

*Explicit signals like thumbs-down or bug reports*

- Surfaces problems you didn't anticipate
- Comes with real examples from actual human users
- The feedback often correlates with product goals

- Sparse and self-selected
- Skews toward severe issues
- Users rarely explain *why* something failed
- Not automated
- Relying primarily on users to catch issues can have negative user impact



**Manual transcript review**

*Humans reading through agent conversations*

- Builds intuition for failure modes
- Catches subtle quality issues automated checks miss
- Helps calibrate what "good" looks like and grasp details

- Time-intensive
- Doesn't scale
- Coverage is inconsistent
- Reviewer fatigue or different reviewers can affect the signal quality
- Typically only gives qualitative signal rather than clear quantitative grading



**Systematic human studies**

*Structured grading of agent outputs by trained raters*

- Gold-standard quality judgements from multiple human raters
- Handles subjective or ambiguous tasks
- Provides signal for improving model-based graders

- Relatively expensive and slow turnaround
- Hard to run frequently
- Inter-rater disagreement requires reconciliation
- Complex domains (legal, finance, healthcare) require human experts to conduct studies