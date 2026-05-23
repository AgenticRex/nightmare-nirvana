export interface AdapterCompleteInput {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}

export interface ModelAdapter {
  readonly name: string;
  complete(input: AdapterCompleteInput): Promise<string>;
}
