import type { ModelAdapter, AdapterCompleteInput } from "./base.js";

export interface OpenAIAdapterOptions {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}

export class OpenAIAdapter implements ModelAdapter {
  readonly name = "openai";
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: OpenAIAdapterOptions = {}) {
    this.apiKey = options.apiKey ?? process.env["OPENAI_API_KEY"];
    this.model = options.model ?? "gpt-4o-mini";
    this.baseUrl = options.baseUrl ?? "https://api.openai.com/v1";
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async complete(input: AdapterCompleteInput): Promise<string> {
    if (!this.apiKey) throw new Error("OpenAIAdapter: missing apiKey");

    const res = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.user },
        ],
        response_format: { type: "json_object" },
        temperature: input.temperature ?? 0.2,
        max_tokens: input.maxTokens ?? 2048,
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAIAdapter: HTTP ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as {
      choices: Array<{ message: { content: string | null } }>;
    };
    return data.choices[0]?.message.content ?? "";
  }
}
