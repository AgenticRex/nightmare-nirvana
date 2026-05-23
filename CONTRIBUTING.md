# Contributing to Nightmare/Nirvana

## 1. Getting Started

```bash
git clone https://github.com/AgenticRex/nightmare-nirvana.git
cd nightmare-nirvana
pnpm install
pnpm -C packages/core test
```

All 67 tests should pass before you touch anything.

## 2. Project Structure

```
nightmare-nirvana/
├── packages/
│   └── core/               # @nightmare-nirvana/core
│       ├── src/
│       │   ├── index.ts            # Public API surface
│       │   ├── nightmare.ts        # runNightmare implementation
│       │   ├── nirvana.ts          # runNirvana implementation
│       │   ├── runner.ts           # runEquilibrium orchestrator
│       │   ├── schemas.ts          # Zod schemas for all I/O types
│       │   ├── prompts/
│       │   │   ├── nightmarePrompts.ts # Adversarial mode prompt builders
│       │   │   └── nirvanaPrompts.ts   # Synthesis prompt builders
│       │   ├── adapters/           # ModelAdapter implementations
│       │   └── util/               # JSON parsing, dedup, helpers
│       └── tests/                  # Vitest test files
├── examples/               # Usage examples
├── docs/                   # Architecture, adapter spec, mode docs
└── CONTRIBUTING.md
```

## 3. Writing Tests

Tests use [Vitest](https://vitest.dev/) and `MockAdapter` — no API keys required.

```ts
import { describe, it, expect } from 'vitest';
import { MockAdapter } from '../src/adapters/mock.js';
import { runNightmare } from '../src/nightmare.js';

describe('my feature', () => {
  it('does the thing', async () => {
    const adapter = new MockAdapter({ /* fixed responses */ });
    const result = await runNightmare({ input: '...', adapter });
    expect(result.risks).toHaveLength(3);
  });
});
```

Run tests:

```bash
pnpm -C packages/core test        # single run
pnpm -C packages/core test:watch  # watch mode
```

## 4. Adding a Nightmare Mode

Nightmare modes are adversarial lenses applied during red-team passes.

Step 1 — Add the mode to the `NightmareMode` union in `src/schemas.ts`:

```ts
export const NightmareModeSchema = z.enum([
  'existing-mode',
  'your-new-mode',   // add here
]);
```

Step 2 — Add a prompt builder in `src/prompts/nightmarePrompts.ts`:

```ts
export function buildYourNewModePrompt(input: string): string {
  return `You are a ${yourNewMode} adversary. Given: ${input} ...`;
}
```

Step 3 — Register it in the `NIGHTMARE_PROMPT_BUILDERS` map:

```ts
export const NIGHTMARE_PROMPT_BUILDERS: Record<NightmareMode, PromptBuilder> = {
  'your-new-mode': buildYourNewModePrompt,
  // ...existing modes
};
```

Write tests before wiring. Cover at least: prompt structure, output schema validity, edge inputs.

## 5. Adding an Adapter

Adapters wrap model providers. Implement the `ModelAdapter` interface:

```ts
import type { ModelAdapter, AdapterCompleteInput } from '@nightmare-nirvana/core';

export class MyAdapter implements ModelAdapter {
  readonly name = 'my-adapter';

  async complete(input: AdapterCompleteInput): Promise<string> {
    // call your provider with input.system and input.user
    // return the response string
    return '';
  }
}
```

Full interface spec: `docs/adapter-spec.md`. The `MockAdapter` is the reference implementation.

## 6. Submitting a PR

Branch naming:

```
feat/short-description
fix/issue-slug
docs/what-changed
```

Commit format (conventional commits):

```
feat: add chaos-agent nightmare mode
fix: handle empty response from adapter
docs: clarify equilibrium threshold behavior
```

PR description must include:
- What changed and why
- Test coverage added or updated
- Any breaking changes (mark clearly)

CI runs on every PR. All checks must pass before review.

## 7. Code of Conduct

Be direct. Be useful. Be respectful of other contributors' time.

- Review feedback is about the code, not the person.
- Keep discussions in issues and PRs, not side channels.
- If you disagree with a decision, open an issue and make the case with evidence.
- Maintainers have final say on what ships; that's not up for debate in PRs.
