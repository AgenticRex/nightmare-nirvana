import type { ModelAdapter, AdapterCompleteInput } from "./base.js";

export interface AnthropicAdapterOptions {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class AnthropicAdapter implements ModelAdapter {
  readonly name = "anthropic";
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: AnthropicAdapterOptions = {}) {
    this.apiKey = options.apiKey ?? process.env["ANTHROPIC_API_KEY"];
    this.model = options.model ?? "claude-sonnet-4-6";
    this.baseUrl = options.baseUrl ?? "https://api.anthropic.com/v1";
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async complete(input: AdapterCompleteInput): Promise<string> {
    if (!this.apiKey) throw new Error("AnthropicAdapter: missing apiKey");

    const res = await this.fetchImpl(`${this.baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        system: input.system,
        messages: [{ role: "user", content: input.user }],
        max_tokens: input.maxTokens ?? 2048,
        temperature: input.temperature ?? 0.2,
      }),
    });

    if (!res.ok) {
      throw new Error(`AnthropicAdapter: HTTP ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as {
      content: Array<{ type: string; text: string }>;
    };
    return data.content
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("");
  }
}
