# Release Checklist

## Pre-release

- [ ] All tests pass: pnpm test
- [ ] Clean TypeScript build: pnpm -C packages/core build
- [ ] Evals pass with mock adapter: pnpm run evals -- --adapter mock
- [ ] Version number correct in packages/core/package.json
- [ ] CHANGELOG.md updated with release notes
- [ ] README.md reflects current state
- [ ] License file present
- [ ] No API keys or secrets in codebase

## Package verification

- [ ] Run: cd packages/core && pnpm pack --dry-run
- [ ] dist/ is included
- [ ] src/ and tests/ are NOT included
- [ ] README.md is included
- [ ] bin entry points to dist/cli.js

## Publishing

Build first:
pnpm -C packages/core build

Then publish:
cd packages/core && npm publish --access public

Or with pnpm:
cd packages/core && pnpm publish --access public --no-git-checks

## Post-release

- [ ] Tag the release: git tag v0.1.0
- [ ] Push tag: git push origin v0.1.0
- [ ] Verify on npmjs.com: https://www.npmjs.com/package/@nightmare-nirvana/core
- [ ] Test install: npm install @nightmare-nirvana/core in a temp directory
- [ ] Test CLI: nightmare-nirvana review <input> --adapter mock
- [ ] Update site if hosted

## Next version prep

- [ ] Update CHANGELOG.md with [Unreleased] section
- [ ] Bump version in packages/core/package.json
