# Modernize nextjs-starter (Bun → pnpm + Pino + tooling)

## Context

The starter is already on a modern stack (Next.js 16 App Router + React Compiler, React 19, Tailwind v4, Biome, Zod v4, Vitest, standalone Docker). This effort migrates the package manager from Bun to pnpm, swaps the logger from Winston to Pino (serverless-correct), adds CI + commitlint, tightens configs to best-practice defaults, and renames the project/git remote. No SPEC.md exists yet; CLAUDE.md is the source of locked decisions and will be updated to reflect the new choices.

## Goals

- Full Bun → pnpm migration with no remaining Bun references
- Replace Winston with idiomatic Pino (stdout-first, serverless-friendly)
- Add GitHub Actions CI mirroring the pre-commit gate
- Add commitlint enforcing the conventional-commit convention
- Tighten tsconfig and add pnpm idioms (engines, packageManager, .npmrc)
- Rename project to `nextjs-starter`, update git remote
- Keep docs (README, CLAUDE.md) accurate

## Non-Goals

- Changing Next.js/React/Tailwind/Biome/Zod versions or architecture
- Reconsidering the in-memory rate limiter (correct zero-infra default)
- Removing `unsafe-inline` CSP (required by Next.js) or single-font choice
- Adding new app features or routes

## Design

### Package manager (Bun → pnpm)
- Delete `bun.lockb`; generate `pnpm-lock.yaml` via `pnpm install`.
- `package.json`: rename to `nextjs-starter`, remove `trustedDependencies`, add `packageManager: "pnpm@<v>"` and `engines: { node: ">=22", pnpm: ">=9" }`.
- Add `.npmrc`: `onlyBuiltDependencies` (sharp, unrs-resolver), `auto-install-peers=true`, `strict-peer-dependencies=false`.
- Husky `pre-commit`: `pnpm exec lint-staged`.
- `.gitignore` / `.dockerignore`: drop `bun-debug.log*`, add pnpm debug artifacts.

### Dockerfile
- Base becomes `node:22-alpine` with corepack-enabled pnpm.
- `deps` stage copies `package.json pnpm-lock.yaml`, runs `pnpm install --frozen-lockfile`.
- `builder` runs `pnpm run build`. Runner stage unchanged (standalone `node server.js`).

### Logger (Winston → Pino)
- `pino` to stdout; `pino-pretty` transport in non-production only.
- Native `redact` for sensitive keys/paths.
- `childLogger(service)` via `.child({ service })`.
- `logError(message, error?, meta?)` and `logHttp(...)` signatures preserved; `logHttp` logs at `info` with `{ type: "http" }`.
- Silent when `NODE_ENV=test`.
- Drops file transports, `LOG_DIR`, and `logs/` directory.

### Env
- Remove `LOG_DIR` from `env.ts` schema and `.env.example`.
- `LOG_LEVEL` enum updated to Pino levels: `fatal, error, warn, info, debug, trace`.

### CI + commitlint
- `.github/workflows/ci.yml`: push/PR to `main` → pnpm/corepack setup, Node 22 + pnpm cache, `install --frozen-lockfile`, then lint, type-check, test, build.
- `@commitlint/cli` + `@commitlint/config-conventional`; `commitlint.config.mjs` with `type-enum` matching CLAUDE.md; Husky `commit-msg` hook `pnpm exec commitlint --edit $1`.

### Config polish
- `tsconfig.json`: `forceConsistentCasingInFileNames`, `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`; bump `target`/`lib` to ES2023.
- README + CLAUDE.md: rewrite bun→pnpm, Winston→Pino, update env table, architecture table, scripts reference.

### Git
- `git remote set-url origin git@github.com:justincordova/nextjs-starter.git`.

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Package manager | pnpm | User requirement; strict, fast, disk-efficient |
| Logger | Pino | Serverless-correct (stdout), faster, ecosystem standard; Winston file transports don't work on serverless |
| File logging | Dropped | Serverless can't write FS; stdout is captured by platform |
| CI | GitHub Actions | Mirrors pre-commit gate; standard for the stack |
| Commit enforcement | commitlint + config-conventional | Enforces existing `type(scope): desc` convention |
| TS strictness | noUncheckedIndexedAccess on | Greenfield-ish; catches null-access bugs early |
| Build-script approval | `.npmrc` onlyBuiltDependencies | pnpm equivalent of Bun trustedDependencies |

## Rejected Alternatives

- **Keep Winston** — file transports are its main draw but unusable on serverless; Pino is the idiomatic modern default.
- **Keep Bun** — explicit user requirement to migrate to pnpm.
- **npm/yarn** — user chose pnpm; it's the strongest of the three for monorepo-ready, strict resolution.
- **Skip noUncheckedIndexedAccess** — no legacy code to break; best to start strict.

## Edge Cases & Constraints

- `pino-pretty` must be a dev-only transport — never load it in production (perf + dependency weight). Guard via `NODE_ENV`.
- Vitest mocks `server-only`; logger still imports `server-only` — keep the existing mock working.
- Removing `logs/` from gitignore/dockerignore is fine since dir is gone; verify nothing references `LOG_DIR`.
- Corepack must be enabled in CI and Docker for pinned pnpm.
- `noUncheckedIndexedAccess` may surface errors in existing code — fix as part of this work.

## Open Questions

- None.
