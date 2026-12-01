# Armoniq Admin — Testing Guide & Quality Standards

This document defines the automated testing architecture, tooling, coverage thresholds, and quality-gate practices for the **Armoniq Admin** panel (`Next.js 16` + `React 19` + `TypeScript` + `Vitest` + `React Testing Library` + `Playwright`).

---

## 1. Testing Pyramid & Directory Layout

All automated tests live under `tests/` and follow a four-layer pyramid:

```text
tests/
├── unit/                  # Pure logic, Zod schemas, utilities, stores, API services, custom hooks
│   ├── constants/         # Permissions & route configuration tests
│   ├── hooks/             # Mutation error handling & RBAC hook tests
│   ├── lib/               # Formatters, analytics, order lifecycle, validation, reorder, redirects
│   ├── services/          # Axios HTTP client interceptors & resource API service tests
│   └── store/             # Zustand auth & UI store state transition tests
├── components/            # Isolated UI primitives & feature widget tests (JSDOM + Testing Library)
├── integration/           # Full feature workflow tests wiring TanStack Query, forms, dialogs & mocked APIs
└── e2e/                   # End-to-end browser workflows in Playwright (Desktop Chrome & Mobile Chrome)
    ├── fixtures/          # Stateful Playwright route mock fixtures (no live secrets needed)
    ├── smoke.spec.ts
    ├── auth-and-rbac.spec.ts
    ├── products-workflow.spec.ts
    ├── orders-workflow.spec.ts
    └── content-and-settings.spec.ts
```

---

## 2. Running Tests

| Command | Scope | Purpose |
| --- | --- | --- |
| `pnpm test` / `pnpm test:unit` | `tests/unit`, `tests/components`, `tests/integration` | Runs all Vitest suites in JSDOM |
| `pnpm test:integration` | `tests/integration/**` | Runs full feature workflow integration tests |
| `pnpm test:coverage` | All Vitest suites | Generates V8 coverage (`text`, `html`, `json`, `coverage/lcov.info`) and enforces ≥ 80% thresholds |
| `pnpm test:e2e` | `tests/e2e/**` | Runs Playwright E2E tests against Desktop & Mobile Chromium |
| `pnpm typecheck` | Entire workspace | Strict `tsc --noEmit` validation (always run on a clean build cache) |
| `pnpm lint` | Entire workspace | ESLint + Next.js + React Compiler checks (must exit with 0 errors and 0 warnings) |

> **First-time Playwright setup:** Run `pnpm exec playwright install chromium` once in your environment before executing `pnpm test:e2e`.

---

## 3. Vitest & React Testing Library Configuration

- **Configuration:** [`vitest.config.ts`](../vitest.config.ts)
- **Setup file:** [`vitest.setup.ts`](../vitest.setup.ts) registers `@testing-library/jest-dom/vitest` matchers and a lightweight `ResizeObserver` polyfill for JSDOM (used by Recharts and container-aware components).
- **Path aliases:** All `@/*`, `@components/*`, `@hooks/*`, `@lib/*`, `@services/*`, and `@store/*` aliases mirror `tsconfig.json`.
- **Coverage provider:** `@vitest/coverage-v8` emits `coverage/lcov.info`, consumed directly by SonarCloud via [`sonar-project.properties`](../sonar-project.properties).

### Mandatory Global Coverage Thresholds

Configured in `vitest.config.ts`:

- **Statements:** ≥ 80%
- **Branches:** ≥ 80%
- **Functions:** ≥ 80%
- **Lines:** ≥ 80%

---

## 4. Feature Coverage Matrix

| Domain | Unit & Utility Tests | Component & Integration Tests | E2E Specs |
| --- | --- | --- | --- |
| **Auth, Sessions & RBAC** | `auth-schema`, `auth-redirect`, `session-broadcast`, `permissions-and-routes`, `auth.service`, `http-client`, `auth.store`, `usePermissions` | `LoginForm`, `RouteGuard`, `PermissionGate`, `SessionWatcher`, `AccessDenied`, `auth-client-state` | `smoke.spec.ts`, `auth-and-rbac.spec.ts` |
| **Dashboard & Analytics** | `dashboard-analytics`, `dashboard.service`, `formatters` | `DashboardWidgets`, `dashboard-overview` | `auth-and-rbac.spec.ts` |
| **Products & Media** | `product-schema`, `products-and-media.service` | `ProductsTableAndPrimitives`, `ProductMediaManager`, `products-management` | `products-workflow.spec.ts` |
| **Orders & Tracking** | `order-lifecycle`, `orders.service` | `orders-management` | `orders-workflow.spec.ts` |
| **Categories & Subcategories** | `category-validation`, `categories.service` | `categories-management` | `content-and-settings.spec.ts` |
| **Banners & Home Slides** | `marketing-and-reorder`, `banners-and-slides.service` | `SortableOrderList`, `banners-and-slides` | `content-and-settings.spec.ts` |
| **Users & Security Logs** | `users-utils`, `users.service` | `users-management` | `auth-and-rbac.spec.ts` |
| **Reviews & Blog** | `reviews-and-blog-utils`, `reviews-and-blog.service` | `reviews-and-blog` | `content-and-settings.spec.ts` |
| **Store Settings & Branding** | `settings-utils`, `store-settings` | `store-settings` | `content-and-settings.spec.ts` |
| **Reusable UI & Notifications** | `ui.store`, `query-client`, `env`, `mutation-errors` | `DataTable`, `ValidatedFormAndPrimitives`, `NotificationsSystem`, `Tabs`, `DialogAndAsyncState`, `AdminLayout` | Covered across all E2E specs |

---

## 5. Playwright E2E Testing Practices

- **Configuration:** [`playwright.config.ts`](../playwright.config.ts) starts Next.js automatically on `http://localhost:3001` (`webServer`) and executes every spec against:
  - `chromium` (`Desktop Chrome`)
  - `Mobile Chrome` (`Pixel 5`)
- **Deterministic API Mocking:** [`tests/e2e/fixtures/mock-api.ts`](../tests/e2e/fixtures/mock-api.ts) intercepts `**/api/v1/**` requests using `page.route()` with an in-memory state store. This lets every workflow test real routing, React Query caching, Zod form validation, dialogs, and responsive layouts without requiring live database credentials or mutating staging data.
- **Debugging Artifacts:** Traces (`on-first-retry`), failure screenshots (`only-on-failure`), and retry videos are captured automatically. Inspect traces with `pnpm exec playwright show-trace <trace.zip>`.

---

## 6. Authoring & SonarCloud Quality Gate Guidelines

To keep both automated tests and the SonarCloud Quality Gate green:

1. **Query by accessible role and label first:** Prefer `getByRole`, `getByLabelText`, and `getByText` over `data-testid`. Use semantic `<output>` elements (implicit `role="status"`) rather than `<div role="status">`.
2. **Keep functions below Cognitive Complexity 15:** Extract list-item cards, filter predicates, and async surface handling (`<AsyncContentState />`) into focused units.
3. **Avoid anti-patterns flagged by static analysis:**
   - Never use `Math.random()` for IDs; use `crypto.randomUUID()` with a deterministic sequence fallback.
   - Never attach `tabIndex={0}` or JSX `onClick` handlers to non-interactive elements (`<div>`, `<dialog>`); manage `<dialog>` backdrop clicks via [`useDialogModal`](../hooks/useDialogModal.ts).
   - Avoid nested ternary expressions and default object literal parameters (`params = {}`).
   - Avoid super-linear backtracking regexes; use linear string helpers or Zod built-ins (`z.email()`).
   - Use `throw error` instead of `return Promise.reject(error)` inside `async` functions.
   - Use stable domain IDs or content-derived keys instead of array indices (`key={index}`).
4. **Reset shared state between tests:** Always create a fresh `QueryClient` with `retry: false`, clear `useAuthStore` / `useUiStore`, and restore mocks in `beforeEach` / `afterEach`.
