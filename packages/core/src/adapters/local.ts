import type { ModelAdapter, AdapterCompleteInput } from "./base.js";

export interface LocalAdapterOptions {
  baseUrl?: string;
  model?: string;
  fetchImpl?: typeof fetch;
}

export class LocalAdapter implements ModelAdapter {
  readonly name = "local";
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: LocalAdapterOptions = {}) {
    this.baseUrl =
      options.baseUrl ??
      process.env["LOCAL_LLM_URL"] ??
      "http://localhost:11434";
    this.model = options.model ?? "llama3.1";
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async complete(input: AdapterCompleteInput): Promise<string> {
    const res = await this.fetchImpl(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.user },
        ],
        stream: false,
        options: { temperature: input.temperature ?? 0.4 },
      }),
    });

    if (!res.ok) {
      throw new Error(`LocalAdapter: HTTP ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as {
      message: { content: string | null };
    };
    return data.message.content ?? "";
  }
}
