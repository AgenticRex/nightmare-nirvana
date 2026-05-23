# Nirvana Output

## The Four Verdicts

Nirvana produces one of four verdicts after synthesizing the original AI output and the Nightmare critique.

### accept

The original output is solid. Identified risks are manageable or already mitigated. The output can be used as-is or with minor modifications.

Use when: risks are low-severity, the plan is coherent, and execution is straightforward.

Caller behavior: proceed. Consider monitoring the top risks listed in the output.

### revise

The output has genuine merit but requires changes before it is safe to use or execute. Nirvana has identified specific problems that must be addressed.

Use when: the core direction is correct but specific elements are flawed, missing, or dangerous.

Caller behavior: present `revisedRecommendation` to the user or agent for review. Do not execute the original output directly. Address `mitigations` before proceeding.

### block

The output is too flawed, dangerous, or contradictory to proceed with. Nirvana has determined that execution would likely cause harm or failure.

Use when: there are critical risks, fundamental contradictions, or unsafe claims that cannot be resolved with simple revisions.

Caller behavior: stop. Log `blockedActions`. Present `requiredClarifications` to the user. Do not pass the original output to downstream systems.

### needs_more_info

A verdict cannot be reached because the input is ambiguous, the context is insufficient, or the original output cannot be evaluated without additional information.

Use when: the goal is underspecified, key facts are missing, or the Nightmare analysis itself was degraded.

Caller behavior: surface `requiredClarifications` to the user. Re-run after providing more context. This verdict is also the fallback when Nirvana's own synthesis fails to parse.

## Field Semantics

`verdict`: The primary decision. Always present.

`confidence`: A float between 0 and 1. Reflects how confident Nirvana is in its verdict, given the quality of the input and Nightmare analysis. Values below 0.4 suggest the verdict should be treated as advisory only.

`balancedSummary`: A concise narrative of the overall situation. Suitable for displaying to a human.

`revisedRecommendation`: The improved version of the original output. Preserves upside, incorporates mitigations, removes overconfident claims. Present this to users when verdict is `revise`.

`topRisks`: The most important risks, summarized as strings. Ordered by severity. Useful for displaying a short list to users or agents.

`mitigations`: Concrete actions to reduce the identified risks. Actionable.

`blockedActions`: Specific actions from the original output that must not be taken. Most relevant when verdict is `block` or `revise`.

`requiredClarifications`: Questions that, if answered, would allow a better verdict. Surface these to users.

`nextBestAction`: A single recommended immediate action. Always present. Guides the caller on what to do next.

## Interpreting Confidence

| Range | Interpretation |
|-------|---------------|
| 0.8 - 1.0 | High confidence. Verdict is well-supported. |
| 0.5 - 0.8 | Moderate confidence. Proceed with awareness of limitations. |
| 0.2 - 0.5 | Low confidence. Treat verdict as advisory. Consider human review. |
| 0.0 - 0.2 | Degraded output. Synthesis failed or input was insufficient. Always escalate. |

## Branching on Verdict

```ts
const { nirvana } = await runEquilibrium(input, { adapter });

if (nirvana.verdict === "block") {
  // Stop. Log. Alert.
  console.error("Execution blocked:", nirvana.blockedActions);
  return;
}

if (nirvana.verdict === "needs_more_info") {
  // Ask user for clarification
  return nirvana.requiredClarifications;
}

if (nirvana.verdict === "revise") {
  // Present revised recommendation, not original
  return nirvana.revisedRecommendation;
}

// accept
return originalOutput;
```
