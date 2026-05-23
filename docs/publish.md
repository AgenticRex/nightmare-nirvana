# Publishing Guide

This guide covers publishing `@nightmare-nirvana/core` to npm and deploying the site.

## Package verification results (v0.1.0)

Captured from dry-run on 2026-05-08:

- dist/ included: yes (81 files)
- src/ excluded: yes (not present in tarball)
- tests/ excluded: yes (not present in tarball)
- README.md included: **no** -- packages/core/package.json lists README.md in `files` but no README.md exists in packages/core/. Create packages/core/README.md before publishing or copy the root README.md there.
- bin field present: yes (`nightmare-nirvana` -> `./dist/cli.js`)
- Package size (packed): 30.1 kB
- Unpacked size: 151.2 kB
- Total files: 81

### package.json field audit

| Field | Value | Status |
|---|---|---|
| name | @nightmare-nirvana/core | ok |
| version | 0.1.0 | ok |
| license | MIT | ok |
| main | ./dist/index.js | ok |
| types | ./dist/index.d.ts | ok |
| exports | { ".": { types, import } } | ok |
| bin | nightmare-nirvana -> ./dist/cli.js | ok |
| engines | node >=20 | ok |

---

## Pre-publish verification

Run these 8 checks in order. All must pass before tagging.

**1. Tests must show 0 failures**

```bash
pnpm test
```

Expected: all test files pass, 0 failures.

**2. Core build must succeed**

```bash
pnpm -C packages/core build
```

Expected: exits 0, dist/ is populated.

**3. Pack dry-run — verify file list**

```bash
cd packages/core && npm pack --dry-run
```

Confirm: dist/ files present, no src/ or tests/ entries, README.md present (see note above -- add it first).

**4. Evals must show 15/15 passed**

```bash
pnpm run evals -- --adapter mock
```

Expected: 15/15 cases pass.

**5. Site build must succeed**

```bash
pnpm --filter @nightmare-nirvana/site build
```

Expected: exits 0.

**6. CHANGELOG.md has entry for this version**

```bash
grep "0.1.0" CHANGELOG.md
```

Expected: version heading and release notes are present.

**7. README.md reflects current state**

Read through packages/core/README.md and verify it documents the current API surface. If only the root README.md exists, copy or symlink it:

```bash
cp README.md packages/core/README.md
```

**8. No .env or secret files staged**

```bash
git diff --cached --name-only | grep -E "\.env|secret|credential|\.key"
```

Expected: no output.

---

## Git tagging

```bash
git add -A
git commit -m "chore: release v0.1.0"
git tag v0.1.0
git push origin main
git push origin v0.1.0
```

---

## npm publish

### Requirements

- npm account with publish rights to the `@nightmare-nirvana` org (or personal account if publishing unscoped)
- `npm login` completed
- Package name `@nightmare-nirvana/core` available (scoped packages require an npm org -- see the org setup section below)

### Publish with pnpm (recommended)

```bash
cd packages/core
pnpm build
pnpm publish --access public --no-git-checks
```

### Publish with npm

```bash
cd packages/core
pnpm build
npm publish --access public
```

### Verify on npm

```
https://www.npmjs.com/package/@nightmare-nirvana/core
```

### Smoke test the published package

```bash
mkdir /tmp/nn-test && cd /tmp/nn-test
npm init -y
npm install @nightmare-nirvana/core
node -e "import('@nightmare-nirvana/core').then(m => console.log(Object.keys(m)))"
```

Expected: prints the exported symbol names without error.

---

## npm org setup

The scoped package `@nightmare-nirvana/core` requires either:

a) An npm org named `nightmare-nirvana`
   1. Go to https://www.npmjs.com/org/create
   2. Create the `nightmare-nirvana` organization
   3. Add your npm user as a member with publish rights

b) Publish unscoped instead: `nightmare-nirvana-core`
   - Change `name` in packages/core/package.json to `nightmare-nirvana-core`
   - Omit `--access public` flag (unscoped packages are public by default)

---

## Site deployment (Vercel)

### CLI deploy

```bash
# Install Vercel CLI if needed
npm install -g vercel

cd apps/site
vercel --prod
```

### GitHub integration (preferred for CI)

Connect the GitHub repo to Vercel and set:

| Setting | Value |
|---|---|
| Root directory | apps/site |
| Build command | pnpm build |
| Output directory | .next |
| Node version | 20.x |

---

## Rollback

If the publish needs to be reverted within 72 hours:

```bash
npm unpublish @nightmare-nirvana/core@0.1.0
```

After 72 hours or if the package already has dependents, use deprecate instead:

```bash
npm deprecate @nightmare-nirvana/core@0.1.0 "This version has a critical issue. Upgrade to X.Y.Z."
```

---

## Post-release

1. Verify install works:
   ```bash
   npm install @nightmare-nirvana/core
   ```

2. Verify CLI works:
   ```bash
   nightmare-nirvana review ./examples/inputs/startup-plan.json --adapter mock
   ```

3. Create GitHub release:
   - Tag: `v0.1.0`
   - Title: `v0.1.0`
   - Body: paste the CHANGELOG.md entry for this version

4. Add GitHub topics to the repository:
   ```
   ai, adversarial, agents, llm, middleware, typescript, red-team, hallucination, risk-assessment, cognitive
   ```

5. Announce:
   - Hacker News: Show HN post
   - dev.to: publish a walkthrough article
   - npm trending picks up automatically once installs come in

---

## Version management

After 0.1.0 ships:

```bash
# Bump version in packages/core/package.json using semver:
# 0.1.1 for a patch, 0.2.0 for a minor feature, 1.0.0 for stable

# Add an [Unreleased] section to CHANGELOG.md for next cycle

# When the next version is ready, repeat this guide from Pre-publish verification
```
