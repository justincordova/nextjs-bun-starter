# Next.js Starter

A production-ready Next.js 16 starter with pnpm, TypeScript, Tailwind CSS v4, and batteries included.

---

## What's Inside

### Stack

| Layer                | Choice                                            |
| -------------------- | ------------------------------------------------- |
| Package manager      | pnpm (pinned via corepack)                        |
| Runtime              | Node 22 (dev/build/production)                    |
| Framework            | Next.js 16 — App Router, React 19, React Compiler |
| Language             | TypeScript strict mode, ES2023 target             |
| Styles               | Tailwind CSS v4 with `@theme` API                 |
| Testing              | Vitest + Testing Library + jsdom                  |

### Infrastructure (`src/lib/` — server-only)

All files in `src/lib/` import `"server-only"` and are safe to use exclusively in server components and API routes.

| File             | What it does                                                                                                                                                                                                                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `env.ts`         | Validates environment variables with Zod v4 at startup. The app exits with a clear error if any variable is invalid.                                                                                                                                                                                                                                  |
| `logger.ts`      | Pino logger. Pretty console output in development (`pino-pretty`), structured JSON to stdout in production for the platform to capture. Automatically redacts sensitive keys (`password`, `token`, `authorization`, `secret`, `apikey`) in all log output. Exports `childLogger(service)`, `logError`, and `logHttp` helpers.                          |
| `api-error.ts`   | `ApiError` class (status code + message), `handleApiError` (converts unknown errors to `NextResponse`), and `createErrorResponse` factory.                                                                                                                                                                                                            |
| `api-wrapper.ts` | `withHttpLogging` — wraps a route handler and logs method, URL, status, and duration via `logHttp`.                                                                                                                                                                                                                                                   |
| `rate-limit.ts`  | Per-route in-memory rate limiting via `rate-limiter-flexible`. Limiter instances are cached by ID. Returns a `429` response with `Retry-After` and `X-RateLimit-*` headers when the limit is exceeded. For multi-instance deployments (Vercel, clustered Node), swap `RateLimiterMemory` for `RateLimiterRedis` — the swap is documented in the file. |
| `index.ts`       | Barrel export. Has `import "server-only"` at the top so any import from `@/lib` is server-guarded.                                                                                                                                                                                                                                                    |

### Utilities (`src/utils/`)

| File    | What it does                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------- |
| `cn.ts` | Combines `clsx` + `tailwind-merge` into a single `cn(...classes)` helper for conditional and conflict-free class merging. |

### App Pages (`src/app/`)

| File                  | What it does                                                                                                                                                |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout.tsx`          | Root layout. Loads Geist Mono font, sets `metadataBase` from `NEXT_PUBLIC_APP_URL`, applies `font-mono antialiased` globally.                               |
| `page.tsx`            | Starter demo page — replace with your own content.                                                                                                          |
| `error.tsx`           | App Router error boundary (`"use client"`). Logs to console (replace with Sentry or similar in production).                                                 |
| `loading.tsx`         | Global loading skeleton — a centered spinner.                                                                                                               |
| `not-found.tsx`       | 404 page with a link back to home.                                                                                                                          |
| `globals.css`         | Tailwind v4 import + `@theme` block defining `--color-background` and `--font-mono`.                                                                        |
| `api/health/route.ts` | `GET /api/health` — returns `{ status: "ok", timestamp }`. Used as the Docker health check endpoint. Demonstrates rate limiting + HTTP logging integration. |

### Middleware

`src/proxy.ts` — Next.js 16 middleware (replaces `middleware.ts`). Currently a pass-through placeholder. Add auth checks, redirects, or custom headers here. Security headers are applied globally in `next.config.ts`, not here.

> **Note:** The matcher excludes `/api/*` routes. API routes handle their own auth and rate limiting. Remove `api|` from the matcher if you need middleware on API routes.

### Configuration

| File                  | Purpose                                                                                                                           |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `next.config.ts`      | Standalone output, React Compiler enabled, security headers applied to all routes via `headers()`.                                |
| `tsconfig.json`       | Strict mode (incl. `noUncheckedIndexedAccess`), ES2023 target, `@/` path alias pointing to `src/`.                                |
| `vitest.config.ts`    | jsdom environment, `@/` alias, `server-only` mock (required since Vitest doesn't activate the `react-server` conditional export). |
| `biome.json` | Linting and formatting (replaces ESLint + Prettier). 100 char line width, double quotes, trailing commas, semicolons, organizes imports on save. |

### Security Headers (applied globally via `next.config.ts`)

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Security-Policy` — `unsafe-inline` allowed for styles and scripts (required by Next.js critical CSS/script injection)
- `Permissions-Policy` — camera, microphone, geolocation disabled

### Docker

Multi-stage build: pnpm (via corepack) installs and builds on Node 22 Alpine, Node 22 Alpine runs. Standalone output makes the image self-contained. Non-root user (`nextjs:nodejs`, uid/gid 1001). `docker-compose.yml` includes a health check against `/api/health`.

### Git Hooks

Husky runs two hooks:

- **`pre-commit`** — `lint-staged` runs Biome (lint + format) on `.ts`, `.tsx`, `.js`, `.jsx`, `.json`, `.jsonc`.
- **`commit-msg`** — `commitlint` enforces the `type(scope): description` convention (`@commitlint/config-conventional`).

### Continuous Integration

`.github/workflows/ci.yml` runs on push and pull requests to `main`: install (frozen lockfile), lint, type-check, test, and build.

---

## Quick Start (using this repo directly)

```bash
git clone <this-repo> my-project
cd my-project
corepack enable
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Replace `src/app/page.tsx` with your own content and build from there.

---

## Start from Scratch

Use this section if you want to set up an equivalent project manually instead of cloning.

### 1. Create the Next.js project

```bash
npx create-next-app@latest my-project --typescript --app --src-dir --import-alias "@/*"
cd my-project
```

### 2. Install runtime dependencies

```bash
pnpm add pino rate-limiter-flexible tailwind-merge clsx zod
```

### 3. Install dev dependencies

```bash
pnpm add -D @biomejs/biome husky lint-staged vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @vitest/coverage-v8 jsdom babel-plugin-react-compiler pino-pretty @commitlint/cli @commitlint/config-conventional
```

> `server-only` does not need to be installed — Next.js/Turbopack provides it as a virtual module at build time. The Vitest mock in `src/tests/__mocks__/server-only.ts` handles it for tests.

### 4. Ensure Tailwind CSS v4

`create-next-app@latest` with Next.js 16 should scaffold Tailwind v4 already. Verify:

```bash
pnpm ls tailwindcss   # should show tailwindcss@^4
```

If you see Tailwind v3, upgrade it:

```bash
pnpm remove tailwindcss postcss autoprefixer
pnpm add -D tailwindcss@^4 @tailwindcss/postcss
rm -f tailwind.config.ts tailwind.config.js
```

Your `postcss.config.mjs` should contain only:

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

Do not add `autoprefixer` or `postcss-import` — Tailwind v4 handles both automatically.

### 5. Create the directory structure

```bash
mkdir -p src/components src/hooks src/services src/types src/constants src/lib src/utils src/tests/__mocks__ src/tests/utils src/tests/api src/app/api/health
touch src/components/index.ts src/hooks/index.ts src/services/index.ts src/types/index.ts src/constants/index.ts
```

### 6. Update `package.json`

Add the following to your `package.json`. The `scripts` block replaces the generated one; merge if you have custom entries:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "biome lint --write .",
    "format": "biome format --write .",
    "type-check": "tsc --noEmit",
    "test": "vitest run",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage",
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx,json,jsonc}": [
      "biome check --write --no-errors-on-unmatched --files-ignore-unknown=true"
    ]
  }
}
```

### 7. Initialize Husky

```bash
pnpm exec husky init
echo "pnpm exec lint-staged" > .husky/pre-commit
echo 'pnpm exec commitlint --edit "$1"' > .husky/commit-msg
```

### 8. Copy these files from this starter

Copy the following files verbatim — they require no project-specific changes:

**Configuration:**

- `biome.json`
- `vitest.config.ts`

**Next.js config** — replace the generated `next.config.ts`:

- `next.config.ts`

**TypeScript config** — update `tsconfig.json` to match this repo's version (adds `@/*` alias, sets `target: "ES2023"`, adds `incremental: true`, `noUncheckedIndexedAccess`, `forceConsistentCasingInFileNames`, `noFallthroughCasesInSwitch`).

**Server infrastructure** (copy the entire directory):

- `src/lib/env.ts`
- `src/lib/logger.ts`
- `src/lib/api-error.ts`
- `src/lib/api-wrapper.ts`
- `src/lib/rate-limit.ts`
- `src/lib/index.ts`

**Utilities:**

- `src/utils/cn.ts`
- `src/utils/index.ts`

**Middleware:**

- `src/proxy.ts`

**App shell** (replace the generated files):

- `src/app/globals.css`
- `src/app/layout.tsx`
- `src/app/error.tsx`
- `src/app/loading.tsx`
- `src/app/not-found.tsx`

**API route:**

- `src/app/api/health/route.ts`

**Test infrastructure:**

- `src/tests/setup.ts`
- `src/tests/__mocks__/server-only.ts`
- `src/tests/utils/cn.test.ts`
- `src/tests/api/health.test.ts`

**Environment:**

- `.env.example` → copy and also run `cp .env.example .env.local`

**Delete** the generated `src/app/page.tsx` content and replace with your own, or copy this starter's demo page as a reference.

### 9. Verify the setup

```bash
pnpm run type-check   # tsc --noEmit should pass with 0 errors
pnpm lint             # Biome should pass
pnpm run test         # All tests should pass
pnpm run build        # Build should complete with no warnings
```

---

## Project Structure

```
src/
├── app/                  Next.js App Router pages and layouts
│   └── api/              API route handlers
├── lib/                  Server-only infrastructure
│   ├── env.ts            Zod environment validation
│   ├── logger.ts         Pino logger
│   ├── api-wrapper.ts    HTTP request logging middleware
│   ├── api-error.ts      Standardized API error responses
│   └── rate-limit.ts     Per-route rate limiting
├── components/           React components
├── hooks/                Custom React hooks
├── services/             Business logic / external API clients
├── types/                TypeScript type definitions
├── constants/            App-wide constants
├── utils/                Shared utilities (cn, etc.)
├── tests/                Test files and setup
└── proxy.ts              Next.js middleware
```

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```bash
cp .env.example .env.local
```

| Variable              | Description                                            | Default                       |
| --------------------- | ------------------------------------------------------ | ----------------------------- |
| `NODE_ENV`            | Environment mode                                       | `development`                 |
| `LOG_LEVEL`           | Logger verbosity (`fatal`–`trace`)                     | `debug` (dev) / `info` (prod) |
| `NEXT_PUBLIC_APP_URL` | Public-facing application URL — used as `metadataBase` | `http://localhost:3000`       |

Variables are validated at startup with Zod. The app exits with a clear error message if any variable is missing or invalid.

---

## Scripts

| Script                   | Description                    |
| ------------------------ | ------------------------------ |
| `pnpm dev`               | Start development server       |
| `pnpm run build`         | Build for production           |
| `pnpm start`             | Start production server        |
| `pnpm lint`              | Run Biome linter (fixes issues) |
| `pnpm run format`        | Format files with Biome        |
| `pnpm run type-check`    | TypeScript type checking       |
| `pnpm run test`          | Run tests once                 |
| `pnpm run test:ui`       | Run tests with interactive UI  |
| `pnpm run test:coverage` | Run tests with coverage report |

---

## Docker

```bash
docker compose up
```

Multi-stage build: pnpm (via corepack) for install/build on Node 22 Alpine, Node 22 Alpine for runtime. Standalone output, non-root user (`nextjs:nodejs`), health-checked via `GET /api/health`.

> Logs are written as structured JSON to stdout. The container runtime (Docker, your orchestrator, or a serverless platform) is responsible for capturing and shipping them — no log files are written to disk.

---

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [pnpm Documentation](https://pnpm.io)
- [Vitest Documentation](https://vitest.dev)
- [Zod Documentation](https://zod.dev)
- [Tailwind CSS v4](https://tailwindcss.com/docs/v4-beta)
- [Pino](https://getpino.io)
