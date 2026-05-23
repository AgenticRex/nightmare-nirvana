#!/usr/bin/env node
import { readFile } from "fs/promises";
import { resolve } from "path";
import {
  NormalizedInputSchema,
  runEquilibrium,
  MockAdapter,
  OpenAIAdapter,
  AnthropicAdapter,
  LocalAdapter,
  type NightmareMode,
  NIGHTMARE_MODES,
} from "./index.js";
import { formatReport } from "./reporter.js";

function printUsage(): void {
  process.stderr.write(
    [
      "Usage: nightmare-nirvana <command> [options]",
      "",
      "Commands:",
      "  review <input-file>   Review a JSON input file",
      "  init                  Initialize Nightmare/Nirvana in your project",
      "",
      "Options (for review):",
      "  --adapter <mock|openai|anthropic|local>",
      "  --json",
      "  --modes <mode1,mode2,...>",
      "",
      "Available modes:",
      `  ${NIGHTMARE_MODES.join(", ")}`,
      "",
      "Examples:",
      "  nightmare-nirvana review ./input.json --adapter mock",
      "  nightmare-nirvana review ./input.json --adapter mock --json",
      "  nightmare-nirvana review ./input.json --modes contradiction_check,hallucination_check",
      "  nightmare-nirvana init",
      "",
    ].join("\n")
  );
}

function parseArgs(argv: string[]): {
  inputFile: string | null;
  adapter: string;
  json: boolean;
  modes: NightmareMode[] | undefined;
} {
  const args = argv.slice(2);

  if (args[0] !== "review") {
    return { inputFile: null, adapter: "mock", json: false, modes: undefined };
  }

  let inputFile: string | null = null;
  let adapter = "mock";
  let json = false;
  let modes: NightmareMode[] | undefined;

  for (let i = 1; i < args.length; i++) {
    const arg = args[i] as string | undefined;
    if (arg === undefined) break;
    if (arg === "--json") {
      json = true;
    } else if (arg === "--adapter") {
      const next = args[i + 1];
      if (next !== undefined) {
        adapter = next;
        i++;
      }
    } else if (arg === "--modes") {
      const next = args[i + 1];
      if (next !== undefined) {
        const raw = next.split(",").map((m) => m.trim());
        const valid = NIGHTMARE_MODES as readonly string[];
        const invalid = raw.filter((m) => !valid.includes(m));
        if (invalid.length > 0) {
          process.stderr.write(`Error: Unknown modes: ${invalid.join(", ")}\n`);
          process.stderr.write(`Available modes: ${NIGHTMARE_MODES.join(", ")}\n`);
          process.exit(1);
        }
        modes = raw as NightmareMode[];
        i++;
      }
    } else if (!arg.startsWith("--")) {
      inputFile = arg;
    }
  }

  return { inputFile, adapter, json, modes };
}

async function main(): Promise<void> {
  // Handle --help / -h / help before any other parsing
  const firstArg = process.argv[2];
  if (firstArg === "--help" || firstArg === "-h" || firstArg === "help") {
    printUsage();
    process.exit(0);
  }

  // Handle init subcommand before review parsing
  if (firstArg === "init") {
    const { runInit } = await import("./init.js");
    await runInit();
    process.exit(0);
  }

  const { inputFile, adapter: adapterName, json, modes } = parseArgs(process.argv);

  if (!inputFile) {
    printUsage();
    process.exit(1);
  }

  const filePath = resolve(inputFile);

  let raw: string;
  try {
    raw = await readFile(filePath, "utf-8");
  } catch {
    process.stderr.write(`Error: File not found: ${filePath}\n`);
    process.exit(1);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: Invalid JSON in ${filePath}: ${msg}\n`);
    process.exit(1);
  }

  const validated = NormalizedInputSchema.safeParse(parsed);
  if (!validated.success) {
    process.stderr.write(`Error: Invalid input: ${validated.error.message}\n`);
    process.exit(1);
  }

  let adapter;
  if (adapterName === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      process.stderr.write("Error: OPENAI_API_KEY environment variable is required for openai adapter\n");
      process.exit(1);
    }
    adapter = new OpenAIAdapter({ apiKey });
  } else if (adapterName === "anthropic") {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      process.stderr.write("Error: ANTHROPIC_API_KEY environment variable is required for anthropic adapter\n");
      process.exit(1);
    }
    adapter = new AnthropicAdapter({ apiKey });
  } else if (adapterName === "mock") {
    adapter = new MockAdapter();
  } else if (adapterName === "local") {
    adapter = new LocalAdapter();
  } else {
    process.stderr.write(`Error: Unknown adapter: ${adapterName}. Choose mock, openai, anthropic, or local.\n`);
    process.exit(1);
  }

  const result = await runEquilibrium(validated.data, {
    adapter,
    ...(modes !== undefined && { modes }),
  });

  if (json) {
    process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  } else {
    process.stdout.write(formatReport(result) + "\n");
  }
}

main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`Error: ${msg}\n`);
  process.exit(1);
});
