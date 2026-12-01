# Armoniq Admin — Deployment & Production Operations Guide

This guide documents local development setup, environment variable configuration, CI/CD pipelines, Vercel production deployment, cross-origin cookie/CORS alignment with the Armoniq API, and release rollback procedures.

---

## 1. Local Development

### Prerequisites

- **Node.js 24 LTS** (or >= 20.x)
- **pnpm 11.x** (`corepack enable` recommended)
- Running **Armoniq API** instance (default: `http://localhost:4000`)

### Setup & Run

```bash
# 1. Install dependencies
pnpm install --frozen-lockfile

# 2. Create local environment file (never committed)
cp .env.example .env.local
# Windows PowerShell: Copy-Item .env.example .env.local

# 3. Start the Next.js development server (defaults to port 3001)
pnpm dev
```

Open `http://localhost:3001/login` and sign in with an `ADMIN` account configured in the Armoniq API.

---

## 2. Environment Variables

> **Security Rule:** Every `NEXT_PUBLIC_*` variable is embedded into the client JavaScript bundle at build time. **Never** store API keys, JWT secrets, database URIs, or Cloudinary secrets in any `NEXT_PUBLIC_*` variable. The Admin panel delegates all privileged operations (authentication cookies, signed Cloudinary upload signatures, database mutations) strictly to the **Armoniq API**.

### Application Variables (`.env.local` & Vercel Project Settings)

| Variable | Required | Type in Vercel | Default | Example (Production) | Description |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | **Yes** | Config | `http://localhost:4000` | `https://api.armoniq.com` | Base origin of the Armoniq API (with or without `/api/v1`; normalized automatically by `lib/env.ts`) |
| `NEXT_PUBLIC_APP_NAME` | No | Config | `Armoniq Admin` | `Armoniq Admin` | Display name used across UI headers and metadata |
| `NEXT_PUBLIC_APP_VERSION` | No | Config | `0.1.0` | `1.0.0` | Release version badge shown in sidebar/footer |
| `NEXT_PUBLIC_STORE_CURRENCY` | No | Config | `USD` | `COP` or `USD` | Default 3-letter ISO-4217 currency code for admin formatters |
| `NEXT_PUBLIC_SITE_URL` | No | Config | `http://localhost:3001` | `https://admin.armoniq.com` | Canonical origin of the Admin console |
| `PORT` | Local only | N/A | `3001` | — | Local dev/E2E port (ignored by Vercel) |

### CI/CD Repository Secrets (GitHub Actions)

Configure under **GitHub Repository → Settings → Secrets and variables → Actions**:

| Name | Kind | Used By | Purpose |
| --- | --- | --- | --- |
| `SONAR_TOKEN` | Secret | `.github/workflows/build.yml` | Authenticates SonarCloud static analysis & coverage upload |
| `VERCEL_TOKEN` | Secret (optional) | `.github/workflows/deploy-vercel.yml` | Authenticates manual `workflow_dispatch` Vercel CLI deploys |
| `VERCEL_ORG_ID` | Secret (optional) | `.github/workflows/deploy-vercel.yml` | Target Vercel team/account ID from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | Secret (optional) | `.github/workflows/deploy-vercel.yml` | Target Vercel project ID from `.vercel/project.json` |
| `NEXT_PUBLIC_API_URL` | Variable (optional) | `.github/workflows/build.yml` | Production API URL validated during CI build |

---

## 3. Production Build & Pre-Release Verification

Before releasing, run the full local quality checklist:

```bash
pnpm lint               # ESLint + React Compiler checks (0 errors, 0 warnings)
pnpm typecheck          # Strict tsc --noEmit
pnpm test:coverage      # Vitest unit/component/integration + >= 80% coverage thresholds
pnpm test:integration   # Dedicated integration workflows
pnpm test:e2e           # Playwright E2E across Desktop Chrome & Mobile Chrome
pnpm build              # Next.js production bundle verification
```

---

## 4. CI/CD Pipelines (GitHub Actions)

### Continuous Integration — [`.github/workflows/build.yml`](../.github/workflows/build.yml)

Triggers automatically on every push to `main` and every Pull Request targeting `main`:

1. **Install (`install`)**: Installs dependencies with `pnpm install --frozen-lockfile` on Node 24.
2. **Static Quality (`lint`, `typecheck`)**: Runs ESLint and strict TypeScript checking in parallel.
3. **Automated Tests (`unit-tests`, `integration-tests`, `e2e-tests`)**: Runs Vitest with V8 coverage (`coverage/lcov.info`), integration suites, and Playwright E2E tests (uploads `playwright-report/` artifact on failure).
4. **SonarCloud (`sonar`)**: Uploads coverage and enforces the SonarCloud Quality Gate.
5. **Production Build (`build`)**: Compiles Next.js (`pnpm build`) and uploads `.next/` build artifacts.

### Manual Vercel Deployment — [`.github/workflows/deploy-vercel.yml`](../.github/workflows/deploy-vercel.yml)

Optional `workflow_dispatch` workflow allowing manual `preview` or `production` deployments via `vercel pull` → `vercel build` → `vercel deploy --prebuilt` without passing `--token` on the command line.

---

## 5. Deploying to Vercel

### Option A — Recommended: Native Vercel Git Integration

1. Sign in to [Vercel](https://vercel.com) and click **Add New… → Project**.
2. Import the `Armoniq-admin` GitHub repository.
3. Verify the build settings (auto-detected from [`vercel.json`](../vercel.json)):
   - **Framework Preset:** Next.js
   - **Install Command:** `pnpm install --frozen-lockfile`
   - **Build Command:** `pnpm build`
   - **Node.js Version:** `24.x` (in Project Settings → General)
4. Add the **Environment Variables** in **Project Settings → Environment Variables** (as `Config` values):
   - `NEXT_PUBLIC_API_URL` = your deployed Armoniq API URL (e.g. `https://api.armoniq.com`)
   - `NEXT_PUBLIC_STORE_CURRENCY` = `COP` (or `USD`)
   - `NEXT_PUBLIC_APP_NAME` = `Armoniq Admin`
   - `NEXT_PUBLIC_APP_VERSION` = `1.0.0`
   - `NEXT_PUBLIC_SITE_URL` = your production admin URL (e.g. `https://admin.armoniq.com`)
5. Click **Deploy**. Every subsequent PR generates a Preview URL and merges to `main` deploy automatically to Production.
6. *(Recommended)* Enable **Deployment Checks** in Vercel so production promotion waits for the GitHub Actions CI pipeline to pass.

### Option B — Vercel CLI (Local / Manual)

```bash
# Link local workspace to your Vercel project
vercel link

# Pull environment variables into .env.local
vercel env pull .env.local

# Create a preview deployment
vercel deploy

# Create a production deployment
vercel deploy --prod

# Instant rollback to a previous healthy deployment
vercel rollback <deployment-url-or-id>
```

---

## 6. Production Security & API Alignment Checklist

- **Search Engine Exclusion:** Both [`vercel.json`](../vercel.json) and [`next.config.ts`](../next.config.ts) emit `X-Robots-Tag: noindex, nofollow, noarchive` so the administrative console is never indexed by search engines.
- **Security Headers:** HSTS (`max-age=63072000; includeSubDomains; preload`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive `Permissions-Policy` are enabled on every route.
- **CORS & HttpOnly Cookies (Armoniq API):** Because the Admin sends `withCredentials: true` on Axios requests:
  - Add your exact Vercel Production URL (and custom domain, e.g. `https://admin.armoniq.com`) to the Armoniq API's `CORS_ORIGINS` / allowed origins whitelist.
  - Ensure the Armoniq API sets auth cookies with `HttpOnly; Secure; SameSite=None` when Admin and API are served on different top-level domains (e.g. `*.vercel.app` ↔ `*.onrender.com`), or `SameSite=Lax; Secure` when sharing a root domain (`admin.armoniq.com` ↔ `api.armoniq.com`).
- **Cloudinary Media Uploads:** Uploads request short-lived signed parameters from `POST /api/v1/media/signature` on the Armoniq API; no Cloudinary API secret ever exists in the Admin deployment.

---

## 7. Production Troubleshooting

| Symptom | Likely Cause | Resolution |
| --- | --- | --- |
| Login succeeds (`200`), then immediately redirects back to `/login` | Cross-site cookie blocked by browser | Verify API cookie flags (`Secure; SameSite=None` across domains) and ensure both Admin and API use HTTPS |
| Browser console reports `CORS error` on `/api/v1/*` | Admin origin missing from API CORS whitelist | Add exact Admin origin (no trailing slash) to the Armoniq API CORS configuration and redeploy the API |
| Requests hit `http://localhost:4000` in production | `NEXT_PUBLIC_API_URL` missing at build time | Set `NEXT_PUBLIC_API_URL` in Vercel Project Settings for Production & Preview, then trigger a new deployment (rebuild required for `NEXT_PUBLIC_*`) |
| Image upload fails with `401` / `500` | Cloudinary credentials missing on Armoniq API | Verify `CLOUDINARY_*` server env vars on the Armoniq API backend |
