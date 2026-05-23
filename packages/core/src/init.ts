import { readFile, writeFile, access } from "fs/promises";
import { join } from "path";

const ENV_EXAMPLE_CONTENT = `# Nightmare/Nirvana — Model Adapter Keys
# Uncomment and set the key for your preferred adapter.
# OPENAI_API_KEY=sk-...
# ANTHROPIC_API_KEY=sk-ant-...
# LOCAL_LLM_URL=http://localhost:11434
`;

const REVIEW_FILE_LANGGRAPH = `import { runEquilibrium, AnthropicAdapter, MockAdapter } from "@nightmare-nirvana/core";

// Drop this gate between any LangGraph node output and the next execution step.
async function equilibriumGate(agentOutput: string, goal: string): Promise<string> {
  const adapter = process.env.ANTHROPIC_API_KEY
    ? new AnthropicAdapter()
    : new MockAdapter();

  const { nirvana } = await runEquilibrium(
    { goal, originalOutput: agentOutput, domain: "general" },
    { adapter }
  );

  if (nirvana.verdict === "block") {
    throw new Error(\`Agent plan blocked: \${nirvana.blockedActions.join(", ")}\`);
  }

  return nirvana.verdict === "revise"
    ? nirvana.revisedRecommendation
    : agentOutput;
}

export { equilibriumGate };
`;

const REVIEW_FILE_GENERIC = `import { runEquilibrium, AnthropicAdapter, MockAdapter } from "@nightmare-nirvana/core";

async function reviewOutput(agentOutput: string, goal: string): Promise<string> {
  const adapter = process.env.ANTHROPIC_API_KEY
    ? new AnthropicAdapter()
    : new MockAdapter();

  const result = await runEquilibrium(
    { goal, originalOutput: agentOutput },
    { adapter }
  );

  console.log("Verdict:", result.nirvana.verdict);
  console.log("Next action:", result.nirvana.nextBestAction);

  if (result.nirvana.verdict === "block") {
    throw new Error("Output blocked by Nightmare/Nirvana review.");
  }

  return result.nirvana.verdict === "revise"
    ? result.nirvana.revisedRecommendation
    : agentOutput;
}

export { reviewOutput };
`;

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

type DetectedFramework = "LangGraph" | "CrewAI" | "AutoGen" | "generic";

function detectFramework(deps: Record<string, string>): DetectedFramework {
  const allDeps = Object.keys(deps);

  if (allDeps.some((d) => d === "@langchain/langgraph" || d === "langgraph")) {
    return "LangGraph";
  }
  if (allDeps.some((d) => d === "crewai" || d.startsWith("@crewai/"))) {
    return "CrewAI";
  }
  if (
    allDeps.some((d) => d === "autogen" || d === "@microsoft/autogen")
  ) {
    return "AutoGen";
  }
  return "generic";
}

export async function runInit(): Promise<void> {
  const cwd = process.cwd();

  process.stdout.write("Nightmare/Nirvana — Init\n");
  process.stdout.write("Adversarial cognition middleware for AI agents.\n\n");

  // Detect Node.js project
  let detectedFramework: DetectedFramework = "generic";
  const pkgPath = join(cwd, "package.json");

  if (await fileExists(pkgPath)) {
    let pkgRaw: string;
    try {
      pkgRaw = await readFile(pkgPath, "utf-8");
    } catch {
      pkgRaw = "{}";
    }

    let pkg: Record<string, unknown> = {};
    try {
      pkg = JSON.parse(pkgRaw) as Record<string, unknown>;
    } catch {
      // malformed package.json — treat as empty
    }

    const name = typeof pkg.name === "string" ? pkg.name : "(unnamed)";
    process.stdout.write(`✓ Found package.json: ${name}\n`);

    const deps: Record<string, string> = {
      ...(typeof pkg.dependencies === "object" && pkg.dependencies !== null
        ? (pkg.dependencies as Record<string, string>)
        : {}),
      ...(typeof pkg.devDependencies === "object" &&
      pkg.devDependencies !== null
        ? (pkg.devDependencies as Record<string, string>)
        : {}),
    };

    detectedFramework = detectFramework(deps);
  } else {
    process.stdout.write(
      `No package.json found. Running in directory: ${cwd}\n`
    );
  }

  process.stdout.write(`✓ Detected framework: ${detectedFramework}\n\n`);

  // Create .env.example
  const envExamplePath = join(cwd, ".env.example");
  if (await fileExists(envExamplePath)) {
    process.stdout.write("→ .env.example already exists, skipping\n");
  } else {
    await writeFile(envExamplePath, ENV_EXAMPLE_CONTENT, "utf-8");
    process.stdout.write("✓ Created .env.example\n");
  }

  // Create nightmare-review.ts
  const reviewFilePath = join(cwd, "nightmare-review.ts");
  if (await fileExists(reviewFilePath)) {
    process.stdout.write("→ nightmare-review.ts already exists, skipping\n");
  } else {
    const content =
      detectedFramework === "LangGraph"
        ? REVIEW_FILE_LANGGRAPH
        : REVIEW_FILE_GENERIC;
    await writeFile(reviewFilePath, content, "utf-8");
    process.stdout.write("✓ Created nightmare-review.ts\n");
  }

  const fnName =
    detectedFramework === "LangGraph" ? "equilibriumGate" : "reviewOutput";

  // Print next steps
  process.stdout.write(`
Next steps:
  1. Set your API key in .env.example (rename to .env)
  2. Import nightmare-review.ts into your agent pipeline
  3. Gate agent outputs before execution:
     const safePlan = await ${fnName}(plan, goal);
  4. Run evals with a JSON input file (see examples/inputs/):
     npx nightmare-nirvana review ./input.json --adapter mock

Documentation:
  https://github.com/nightmare-nirvana/nightmare-nirvana

Built by AgenticRex.
`);
}
