# Nightmare Modes

Each mode is a focused adversarial prompt pass. Modes run sequentially. Results are aggregated into a single `NightmareOutput`.

You can run a subset of modes by passing `modes` to `runNightmare` or `runEquilibrium`.

## contradiction_check

Finds internal contradictions, impossible logic, and circular reasoning within the AI output.

Populates: `contradictions`, `detectedRisks`

Questions it asks:
- Does the output contradict itself at any point?
- Does it assert both X and not-X?
- Does it rely on circular reasoning to justify a claim?
- Are there goals that conflict with stated constraints?

Example (business): A plan that says "bootstrap with zero budget" but also "hire a team of 5 in month 1."
Example (code): A function that claims to be thread-safe but writes to shared state without locking.
Example (legal): A contract that grants exclusive rights in one clause and non-exclusive in another.

When to disable: When the output is a single-sentence answer with no internal structure.

## assumption_attack

Identifies every unstated assumption and fragile dependency.

Populates: `hiddenAssumptions`, `detectedRisks`

Questions it asks:
- What does this output assume about the user's situation?
- What does it assume about the market, the technology, or the people involved?
- Which assumptions, if false, would cause complete failure?
- What dependencies are not mentioned but are required?

Example (business): A revenue model that assumes 5% conversion without justifying why.
Example (code): A caching strategy that assumes the dataset fits in memory.
Example (medical): A treatment plan that assumes no drug interactions.

When to disable: When assumptions are fully stated and bounded by the caller's context.

## failure_simulation

Simulates execution under real-world conditions and identifies what breaks first.

Populates: `failureModes`, `detectedRisks`

Questions it asks:
- What breaks under load?
- What breaks when one dependency is unavailable?
- What breaks when the timeline slips by 50%?
- What is the single point of failure?

Example (business): A launch plan that falls apart if ProductHunt has low traffic that day.
Example (code): A job queue that deadlocks under concurrent writes.
Example (finance): A hedging strategy that fails when both legs of the trade move against you.

When to disable: When evaluating a theoretical recommendation with no execution component.

## hallucination_check

Finds unsupported claims, invented statistics, and unverifiable statements.

Populates: `unsafeOrUnverifiedClaims`, `missingInformation`, `detectedRisks`

Questions it asks:
- Is each factual claim backed by a cited source?
- Are any statistics suspiciously round or convenient?
- Are any named tools, APIs, or regulations real and current?
- Does the output claim things that cannot be verified?

Example (business): "ChatGPT has a 97% user satisfaction rate" with no source.
Example (code): Referencing an API endpoint that does not exist in current documentation.
Example (legal): Citing a statute by number that does not correspond to the claimed content.

When to disable: When the output is a creative or hypothetical exercise, not a factual claim.

## adversarial_actor

Attacks the plan from hostile external perspectives.

Populates: `adversarialQuestions`, `failureModes`, `detectedRisks`

Personas used:
- Competitor: how would they exploit or copy this?
- Malicious user: how would they abuse this system?
- Regulator: what compliance issues would they flag?
- Skeptical critic: what is the most obvious objection?
- Edge-case user: what unexpected input would break this?

Example (business): A competitor launches a free version the same week.
Example (code): A user submits a 100MB payload to an input that expects a name.
Example (security): A regulator flags GDPR violations in the data retention policy.

When to disable: When adversarial misuse is not a concern (e.g., internal tooling with no external surface).

## execution_fragility

Finds what makes the plan hard to implement in the real world.

Populates: `failureModes`, `missingInformation`, `detectedRisks`

Questions it asks:
- What skills or tools are required that are not mentioned?
- What would cause a team to get stuck in week 1?
- What third-party dependencies introduce timeline risk?
- What is the true scope, versus the stated scope?

Example (business): A plan that requires hiring ML engineers but assumes a $5k budget.
Example (code): An architecture that depends on a managed service not available in the target region.
Example (personal): A productivity system that requires 4 hours of setup time per week.

When to disable: For recommendations that are advisory only, not implementation plans.

## consequence_scan

Identifies second-order effects, unintended consequences, and systemic risks.

Populates: `detectedRisks`, `hiddenAssumptions`

Questions it asks:
- What happens downstream if this succeeds exactly as planned?
- What reputational risks emerge from this action?
- What are the legal or regulatory consequences in 12 months?
- Who is harmed by the success of this plan?

Example (business): A growth hack that works but causes a brand backlash.
Example (code): A feature that increases engagement but enables harassment.
Example (finance): A cost-cutting measure that reduces short-term spend but creates long-term vendor lock-in.

When to disable: For simple, bounded decisions with no systemic surface area.
