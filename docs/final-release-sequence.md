# Final Release Sequence — v0.1.0

Generated: 2026-05-08. Do NOT publish until every pre-publish check is green.

---

## Current State (verified 2026-05-08)

| Item | Status |
|---|---|
| Git repo | NOT initialized — no .git directory |
| pnpm-lock.yaml | EXISTS (66 kB, committed 2026-05-08) |
| Root version | 0.1.0 |
| packages/core version | 0.1.0 |
| apps/site version | 0.1.0 |
| schemas.ts VERSION const | 0.1.0 |
| packages/core/README.md | EXISTS |
| CHANGELOG.md 0.1.0 entry | EXISTS |
| npm auth | NOT logged in (ENEEDAUTH) |
| npm registry | https://registry.npmjs.org/ |
| publishConfig in package.json | NOT SET (must pass --access public at publish time) |
| @nightmare-nirvana npm org | UNVERIFIED — must confirm before publish |
| Previous pack artifact | packages/core/nightmare-nirvana-core-0.1.0.tgz present (from dry-run) |

---

## Pre-Publish Checklist

- [ ] `npm login` succeeds and `npm whoami` returns the AgenticRex account
- [ ] `@nightmare-nirvana` org exists at https://www.npmjs.com/org/nightmare-nirvana
- [ ] AgenticRex npm user has publish rights to the org
- [ ] `pnpm test` exits 0 with no failures
- [ ] `pnpm -C packages/core build` exits 0 and dist/ is populated
- [ ] `pnpm run evals -- --adapter mock` shows 15/15 passed
- [ ] `pnpm --filter @nightmare-nirvana/site build` exits 0
- [ ] `cd packages/core && npm pack --dry-run` confirms dist/ included, src/ and tests/ excluded, README.md included
- [ ] No .env or secret files present in the tree
- [ ] CHANGELOG.md has the [0.1.0] entry (confirmed — it does)

---

## Step-by-Step Publish Sequence

### 1. Clean the stale pack artifact

```bash
rm ~/nightmare-nirvana/packages/core/nightmare-nirvana-core-0.1.0.tgz
```

A leftover .tgz from the dry-run should not be committed to git.

### 2. Run final build and tests

```bash
cd ~/nightmare-nirvana
pnpm build
pnpm test
pnpm run evals -- --adapter mock
pnpm --filter @nightmare-nirvana/site build
```

All four must exit 0.

### 3. Initialize git repo

```bash
cd ~/nightmare-nirvana
git init
git add .
git status  # review carefully — verify no .env, no .tgz, no secrets
```

Review `git status` output before continuing. If any sensitive files appear, add them to .gitignore and re-run `git add .`.

### 4. First commit

```bash
git commit -m "feat: v0.1.0 initial release

Nightmare/Nirvana — adversarial cognition middleware for AI systems.
7-mode adversarial analysis + Nirvana synthesis + equilibrium gating.
Built by AgenticRex."
```

### 5. Add remote and push

```bash
git remote add origin https://github.com/AgenticRex/nightmare-nirvana.git
git branch -M main
git push -u origin main
```

The GitHub repo https://github.com/AgenticRex/nightmare-nirvana must exist and be empty before this step.

### 6. Tag the release

```bash
git tag -a v0.1.0 -m "v0.1.0 — Initial public release"
git push origin v0.1.0
```

### 7. Log in to npm

```bash
npm login
# Enter username, password, email, and OTP when prompted
npm whoami  # must return AgenticRex (or the account with org publish rights)
```

### 8. Publish to npm

```bash
cd ~/nightmare-nirvana/packages/core
npm publish --access public
```

`publishConfig` is not set in package.json, so `--access public` is required every time for this scoped package.

### 9. Verify publish

```bash
npm info @nightmare-nirvana/core
```

Expected: returns package metadata including version 0.1.0.

Smoke test from a clean directory:

```bash
mkdir /tmp/nn-smoke && cd /tmp/nn-smoke
npm init -y
npm install @nightmare-nirvana/core
node -e "import('@nightmare-nirvana/core').then(m => console.log(Object.keys(m)))"
```

Also verify CLI:

```bash
nightmare-nirvana review ~/nightmare-nirvana/examples/inputs/startup-plan.json --adapter mock
```

### 10. Create GitHub release

Go to https://github.com/AgenticRex/nightmare-nirvana/releases/new

- Tag: v0.1.0
- Title: v0.1.0
- Body: paste the CHANGELOG.md entry for [0.1.0]

### 11. Deploy site

```bash
# Install Vercel CLI if not present
npm install -g vercel

cd ~/nightmare-nirvana/apps/site
vercel --prod
```

Alternatively, connect the GitHub repo to Vercel and configure:

| Setting | Value |
|---|---|
| Root directory | apps/site |
| Build command | pnpm build |
| Output directory | .next |
| Node version | 20.x |

Push to main will then auto-deploy.

### 12. Post-release

Add GitHub topics to the repo:
`ai, adversarial, agents, llm, middleware, typescript, red-team, hallucination, risk-assessment, cognitive`

---

## Publish Order (Critical)

1. npm publish first — package must exist before docs or social posts reference it as installable
2. GitHub push and release second — source live before any announcement
3. Site deploy third — reference the live npm and GitHub URLs from site
4. Social/HN/dev.to last — everything must be live before announcing

---

## Rollback Procedures

### If npm publish fails

```bash
# Check what is live:
npm info @nightmare-nirvana/core versions

# Unpublish within 72 hours (npm policy limit):
npm unpublish @nightmare-nirvana/core@0.1.0

# Fix the issue, rebuild, then re-publish:
pnpm -C packages/core build
cd packages/core && npm publish --access public
```

After 72 hours or if dependents exist, use deprecate instead of unpublish:

```bash
npm deprecate @nightmare-nirvana/core@0.1.0 "Critical issue. Upgrade to X.Y.Z."
```

### If git push fails

```bash
git remote -v
git fetch origin
git log origin/main..HEAD  # see what hasn't pushed
```

Only force-push if no other contributors have pulled:

```bash
# Only if sole contributor and no pull has happened
git push --force-with-lease origin main
```

### If site deploy fails

- Check build logs in the Vercel dashboard
- Re-trigger deploy from dashboard (no code change needed)
- Site failure does NOT block the npm package — package is independent

---

## Operational Risks

| Risk | Severity | Mitigation |
|---|---|---|
| `@nightmare-nirvana` npm org does not exist | BLOCKER | Create at https://www.npmjs.com/org/create before publish step |
| npm not authenticated | BLOCKER | Run `npm login` and verify with `npm whoami` |
| No git repo initialized | BLOCKER | Run `git init` — there is currently no .git directory |
| GitHub repo does not exist | BLOCKER | Create https://github.com/AgenticRex/nightmare-nirvana before pushing |
| `publishConfig` not set in package.json | RISK | Always pass `--access public` at publish time or add `"publishConfig": {"access": "public"}` to packages/core/package.json |
| Stale .tgz artifact in packages/core/ | LOW | Delete nightmare-nirvana-core-0.1.0.tgz before git init |
| dist/ not committed | EXPECTED | dist/ is in .gitignore — it is built at publish time, not committed. Correct behavior. |
| Site references npm package URL before publish | ORDERING | Publish npm first, then deploy site |

---

## Timing Notes

- npm propagation after publish: 1-5 minutes for `npm info` to reflect
- Vercel deploy from CLI: 2-4 minutes typical for a Next.js app
- GitHub release: instant after push and tag
- Total wall-clock time for full sequence (clean run): ~15 minutes

---

## Version Management After 0.1.0

```bash
# Patch: 0.1.1
# Minor feature: 0.2.0
# Stable: 1.0.0

# When ready for next version:
# 1. Bump version in packages/core/package.json
# 2. Add [Unreleased] section to CHANGELOG.md
# 3. Repeat pre-publish checklist
```
