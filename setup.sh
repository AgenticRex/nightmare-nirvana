#!/usr/bin/env bash
set -euo pipefail

# nightmare-nirvana — First-time setup
# Usage: ./setup.sh

echo "=== nightmare-nirvana Setup ==="

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Error: Node.js 20+ is required. https://nodejs.org"; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "Error: pnpm is required. Install: npm install -g pnpm"; exit 1; }

NODE_MAJOR=$(node -e "process.stdout.write(process.version.replace('v','').split('.')[0])")
if [ "$NODE_MAJOR" -lt 20 ]; then
  echo "Error: Node.js 20+ required (found $(node -v))"
  exit 1
fi

# Environment
ENV_FILE="packages/core/.env"
ENV_EXAMPLE="packages/core/.env.example"

if [ ! -f "$ENV_FILE" ]; then
  cp "$ENV_EXAMPLE" "$ENV_FILE"
  echo "Created $ENV_FILE from $ENV_EXAMPLE"
  echo "Edit it to add API keys for your chosen adapter (optional — MockAdapter works without any key)"
else
  echo "$ENV_FILE already exists, skipping"
fi

# Dependencies
echo "Installing dependencies..."
pnpm install

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Next steps:"
echo "  1. Edit packages/core/.env to add an API key (optional)"
echo "  2. Build:   pnpm build"
echo "  3. Test:    pnpm -C packages/core test"
echo "  4. Evals:   pnpm run evals"
echo "  5. Using Claude Code? CLAUDE.md has all the context."
