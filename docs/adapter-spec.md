# Adapter Specification

## Contract

An adapter is any object that satisfies the `ModelAdapter` interface:

```ts
interface ModelAdapter {
  readonly name: string;
  complete(input: AdapterCompleteInput): Promise<string>;
}

interface AdapterCompleteInput {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}
```

The adapter receives a `system` prompt and a `user` prompt. It returns a raw string. That is the entire contract.

## Output Semantics

The adapter is expected to return a string that contains a JSON object. However, the core engine uses `safeParseJson` to extract JSON from the response, so:

- Pure JSON (`{"key":"value"}`) works.
- JSON inside markdown fences works.
- JSON preceded by a prose sentence works.
- Completely malformed output triggers the fallback path without crashing.

Adapters do not need to validate or parse their output. They just return the model's raw response.

## Error Semantics

Throwing is acceptable. The core engine wraps every adapter call in try/catch. A thrown error during a Nightmare mode produces a `meta.adapter_failure` risk entry and processing continues. A thrown error during Nirvana synthesis produces a degraded fallback result.

Do not swallow errors silently inside the adapter. Throw meaningful messages (e.g., HTTP status codes, API error bodies) so the meta-risks are informative.

## Environment Variable Conventions

Built-in adapters read from environment variables at construction time, with an explicit override accepted in the constructor options:

- `OpenAIAdapter`: reads `OPENAI_API_KEY`
- `AnthropicAdapter`: reads `ANTHROPIC_API_KEY`
- `LocalAdapter`: reads `LOCAL_LLM_URL`

Custom adapters should follow the same pattern: read at construction time, accept an explicit key override via constructor options.

## Security Note

The `system` and `user` prompts passed to adapters may contain sensitive content from the caller's `originalOutput` and `context` fields. Do not log full prompts in production adapters. If logging is needed for debugging, redact the `user` prompt body.

## Writing a Minimal Custom Adapter

```ts
import type { ModelAdapter, AdapterCompleteInput } from "@nightmare-nirvana/core";

export class MyCustomAdapter implements ModelAdapter {
  readonly name = "my-custom";

  async complete(input: AdapterCompleteInput): Promise<string> {
    const res = await fetch("https://my-llm-provider.com/v1/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.MY_API_KEY}`,
      },
      body: JSON.stringify({
        system: input.system,
        prompt: input.user,
        temperature: input.temperature ?? 0.3,
        max_tokens: input.maxTokens ?? 2048,
      }),
    });

    if (!res.ok) throw new Error(`MyCustomAdapter: HTTP ${res.status}`);

    const data = await res.json();
    return data.text ?? "";
  }
}
```

## Using MockAdapter in Tests

```ts
import { MockAdapter } from "@nightmare-nirvana/core";

// Default: returns deterministic valid JSON for each mode
const adapter = new MockAdapter();

// Fixed response: always returns this string
const fixed = new MockAdapter({ fixed: '{"verdict":"accept","confidence":0.9,...}' });

// Custom responder: full control
const custom = new MockAdapter({
  responder: (input) => {
    if (input.system.includes("NIRVANA")) return myNirvanaResponse;
    return myNightmareResponse;
  },
});
```

## Determinism

`MockAdapter` is fully deterministic for testing. Real adapters set conservative temperature defaults (0.2 for Nirvana, 0.4 for Nightmare) to minimize variance, but output determinism is not guaranteed for live API calls. Design downstream systems to be robust to variation in the structured output fields.
