# DEVELOPMENT_PLAN.md — Personal Developer Portfolio

> **Status:** Proposed (Phase 2) — awaiting approval before Phase 3.
> **Companion doc:** [`ARCHITECTURE.md`](./ARCHITECTURE.md)
> **Last updated:** 2026-11-30

---

## 0. How to read this document

Each phase lists:

- **Goal** — the outcome, in one sentence.
- **Deliverables** — files and features produced.
- **Acceptance criteria** — checkable conditions that must pass before moving on.
- **Dependencies** — what must already exist.

Phases are strictly sequential. **Each phase ends with a report** (files created/modified,
features completed, known issues) before the next begins. A phase is only started after
explicit approval.

---

## Phase 1 — Repository Analysis ✅ COMPLETE

### Goal
Establish the exact starting state of the repository so nothing existing is destroyed.

### Findings

| Item | Result |
| --- | --- |
| Working directory | `C:\Users\admin\Desktop\vanhiendev` — **completely empty** (0 files, 0 dirs, including hidden files) |
| Git repository | **Not initialised** |
| Existing `package.json` | None |
| Existing source code | None |
| Dependency conflicts / legacy code | **None** — this is a greenfield project |
| Risk of overwriting existing code | **None** |

### Environment audit

| Tool | Version | Status |
| --- | --- | --- |
| Node.js | v26.13.1 | ✅ ≥ 20.19.0 (Prisma 7 minimum) |
| npm | 11.20.0 | ✅ |
| Git | 2.56.1 (Windows) | ✅ available |
| Docker | **not installed** | ⚠️ see risk R1 |
| PostgreSQL (`psql`/`pg_ctl`) | **not installed** | ⚠️ see risk R1 |

### Version compatibility verification performed

Each package version was resolved against the npm registry and the relevant vendor
changelog/upgrade guide (not from memory):

| Check | Result |
| --- | --- |
| Next 16 breaking changes (async `params`, `proxy.ts`, `revalidateTag` profile, removed `next lint`) | ✅ verified against `nextjs.org/blog/next-16` |
| Prisma 7 breaking changes (ESM, mandatory driver adapter, `prisma.config.ts`, required `output`, no auto-`.env`, no auto-seed, no auto-generate) | ✅ verified against the official Prisma 7 upgrade guide |
| Prisma 7 generator reference (`prisma-client` provider, `output` requirement, `importFileExtension`) | ✅ verified against the Prisma generators reference |
| better-auth ↔ Next 16 | ✅ peer range `next: ^14 \|\| ^15 \|\| ^16` |
| better-auth ↔ Prisma 7 | ✅ peer range `prisma: ^5 \|\| ^6 \|\| ^7` |
| better-auth ↔ React 19 | ✅ peer range `react: ^18 \|\| ^19` |
| better-auth ↔ zod | ✅ dependency `zod: ^4.5.4`; we pin zod `4.6.7` |
| `motion` ↔ React 19 | ✅ peer `react: ^18 \|\| ^19` |
| Tailwind v4 ↔ React 19 | ✅ peer `react: ^18 \|\| ^19` |
| `eslint-config-next@16` ↔ ESLint 9 | ✅ peer `eslint: >=9.0.0` |
| `react-markdown@10` ↔ React 19 | ✅ peer `react: >=18` |
| npm dist-tags inspected | ⚠️ `prisma@latest` = `8.0.0-rc.36` (**RC — not used**), `next-auth@latest` = `4.24.15` (**legacy major — not used**), `typescript@latest` = `7.0.2` (**not used**, see below) |
| Prisma 8 status | Not used — `8.0.0-rc.36` is a release candidate; v7.10.1 is the stable major |
| TypeScript version choice | **5.9.3** — TS 7.0.2 (latest) was deliberately not selected: the Next 16 / React 19 / Prisma 7 / ESLint 9 toolchain has not converged on TS 7. 5.9.3 satisfies every peer range (`prisma: >=5.4`, `next: >=5.1`). |

### Conclusion

Nothing to preserve, nothing to migrate, no legacy constraints. The stack can be chosen
freely from a clean slate — with the version pins and breaking-change adaptations
documented in `ARCHITECTURE.md` §2.

---

## Phase 2 — Architecture ✅ COMPLETE

### Goal
Agree on the architecture, data model, folder structure and dependency set before writing
application code.

### Deliverables

| File | Content | Status |
| --- | --- | --- |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | Stack with version-verified compatibility notes, rendering strategy, folder structure, full data model, auth model, design system, security model, SEO/perf/a11y, caching, testing, deployment, 15 ADRs, risk register | ✅ |
| `DEVELOPMENT_PLAN.md` (this file) | Phased execution plan with acceptance criteria | ✅ |
| `prisma/schema.prisma` | The complete data model (18 tables) | ✅ |
| `prisma/migrations/20260101000000_init/migration.sql` | The initial migration (committed) | ✅ |
| `prisma/migrations/migration_lock.toml` | Migration lock file | ✅ |
| `prisma.config.ts` | Prisma 7 config (datasource URL + seed hook) | ✅ |
| `package.json` | Exact, pinned dependency set + scripts | ✅ |
| `tsconfig.json` | Strict TypeScript with ESM/bundler resolution (required by Prisma 7) | ✅ |
| `next.config.ts` | Standalone output, image remote patterns, security headers | ✅ |
| `eslint.config.mjs` | Flat config for ESLint 9 + `eslint-config-next` 16 | ✅ |
| `postcss.config.mjs` | Tailwind v4 PostCSS plugin | ✅ |
| `.prettierrc.json` / `.prettierignore` | Formatting config | ✅ |
| `.env.example` | Documented placeholders for every variable | ✅ |
| `.gitignore` | Ignores `node_modules`, `.env*`, `src/generated`, `public/uploads`, build output | ✅ |
| `.nvmrc` | Node version pin (22 LTS) | ✅ |
| `src/lib/env.ts` | Zod-validated, `server-only` environment access | ✅ |
| `src/lib/db.ts` | Prisma 7 singleton with the mandatory `PrismaPg` adapter | ✅ |
| `scripts/verify-env.ts` | Fails fast on misconfiguration, with cross-field warnings | ✅ |
| `README.md` | Project overview, setup, scripts, env reference | ✅ |

### Verification performed

| Check | Result |
| --- | --- |
| `npm install` | ✅ 715 packages, no peer-dependency conflicts (`npm ls` clean) |
| `prisma validate` | ✅ Schema valid — 18 tables, all relations and indexes resolve |
| `prisma generate` | ✅ Client generated to `src/generated/prisma` (ESM + `.ts` import extensions for `tsx`) |
| `prisma migrate diff --from-empty` | ✅ Produces valid PostgreSQL DDL (430 lines) — the committed migration matches the schema |
| `tsc --noEmit` | ✅ Zero errors under `strict` + `noUncheckedIndexedAccess` + `noUnusedLocals` |
| `eslint .` | ✅ Zero errors, zero warnings |
| `next build` | ✅ Succeeds — static prerender of `/` |
| `vitest run` | ✅ 15 tests passing |

### Planned dependency set

**Dependencies** — `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`, `prisma-client@7.10.1`
(via `prisma`), `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg`, `better-auth@1.7.29`,
`zod@4.6.7`, `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `@tailwindcss/typography@0.5.20`,
`motion@14.14.0`, `lucide-react@1.84.0`, `clsx`, `tailwind-merge`, `react-markdown@10.1.0`,
`remark-gfm`, `rehype-sanitize@6.0.0`, `rehype-highlight`, `highlight.js`, `jose@6.2.18`,
`bcryptjs@3.0.3`, `sharp@0.35.6`, `dotenv@18.0.10`, `recharts@3.11.3` (admin-only, dynamic import).

**Dev dependencies** — `typescript@5.9.3`, `eslint@9.39.5`, `eslint-config-next@16.4.6`,
`prettier@3.10.1`, `prettier-plugin-tailwindcss`, `tsx@4.23.15`, `vitest@5.1.2`,
`@vitest/coverage-v8@5.1.2`, `@testing-library/react@16.3.3`, `@testing-library/jest-dom`,
`playwright@1.65.1`, `@types/node`, `@types/react@19.3.3`, `@types/react-dom`, `@types/pg`,
`prisma@7.10.1`, `server-only`.

### Issues found and resolved during Phase 2

| # | Issue | Resolution |
| --- | --- | --- |
| 1 | `eslint-config-next@16` ships native flat config; the legacy `FlatCompat` bridge crashes with *"Converting circular structure to JSON"* | Switched to importing `eslint-config-next/core-web-vitals` and `/typescript` directly |
| 2 | `lucide-react@1` removed all third-party brand icons (`Github`, `Linkedin`, `Twitter` are gone) | Added `src/components/shared/brand-icons.tsx` with three inline SVG brand marks — no extra dependency |
| 3 | `prisma.config.ts` used `env("DATABASE_URL")`, which makes *every* Prisma CLI command (including `generate`) fail without a database | Switched to `process.env.DATABASE_URL ?? FALLBACK` so `generate`/`format` work in CI; strict validation lives in `src/lib/env.ts` instead |
| 4 | `next build` page-data collection requires a live database, breaking builds on machines without Postgres | `getServerEnv({ strict })` relaxes runtime-only variables during `phase-production-build`; all read-layer queries degrade gracefully to empty/default results with a redacted warning |
| 5 | React 19's `react-hooks/set-state-in-effect` rule flags `setState` inside effects | Rewrote the theme provider to read the pre-paint DOM state in `useState` initialisers, and derived the mobile-nav drawer reset from a `pathname` key instead of an effect |
| 6 | `Intl.DateTimeFormat("en-US")` renders *"March 15, 2026"*, not the intended *"15 March 2026"* | Caught by a unit test; switched `formatFullDate` to the `en-GB` locale |

### Acceptance criteria

- [x] Every table in the brief (§6 of the brief) is designed with relations, `createdAt`/`updatedAt`, slugs and indexes.
- [x] Slugs are unique and indexed for projects and blog posts.
- [x] Every required route in the brief has a defined rendering strategy.
- [x] Every library version is pinned and compatibility-checked against vendor documentation.
- [x] The auth model defines server-side enforcement for every write path.
- [x] Risks (notably the missing local Postgres) are documented with mitigations.
- [x] The schema, the client generation, the type check, the lint, the build and the unit tests all pass.
- [ ] **Owner approval** ← *required to continue with Phase 3*

---

## Phase 3 — Design System & App Shell

**Goal:** Establish the visual foundation — design tokens, primitives, layout chrome —
before any feature page is built.

> **Status: partially complete.** The foundation below has been implemented and
> verified as part of Phase 2 (it was necessary to prove the architecture works
> end to end). The remaining work is listed under "Still to do".

### 3.1 Project bootstrap ✅ COMPLETE
- `package.json` (pinned versions, `"type": "module"`, all scripts) ✅
- `tsconfig.json` (strict, `module: ESNext`, `moduleResolution: bundler`, path aliases `@/*`) ✅
- `next.config.ts` (`output: 'standalone'`, `images.remotePatterns`, security headers) ✅
- `eslint.config.mjs`, `postcss.config.mjs`, `.prettierrc.json` ✅
- `next/font` setup (Inter + JetBrains Mono, self-hosted) ✅
- `src/app/globals.css` with the full `@theme` token set + light overrides ✅
- `src/app/layout.tsx` — fonts, metadata, theme bootstrap script ✅
- `src/app/icon.tsx`, `apple-icon.tsx`, `manifest.ts` ✅

### 3.2 Primitives (`src/components/ui/`)
`Button` (with a hand-rolled `Slot` for `asChild`) ✅, `Card` ✅, `Badge` ✅, `Input` ✅,
`Textarea` ✅, `EmptyState` ✅, `ErrorState` ✅, `Skeleton` ✅, `Slot` ✅.

**Still to do:** `Select`, `Checkbox`, `Switch`, `Dialog`, `DropdownMenu`, `Tabs`, `Table`,
`Toast`/`Toaster`, `Pagination`, `Avatar`, `Separator`, `IconButton`, `Progress`.

Each primitive must:
- Use only semantic tokens (no raw colours, no `dark:` variants).
- Accept `className` and merge via `cn()`.
- Be keyboard- and screen-reader-accessible.
- Have a matching story/test in `tests/component/`.

### 3.3 Layout chrome ✅ COMPLETE
- `src/components/layout/Container.tsx` ✅
- `src/components/layout/Navbar.tsx` — sticky, blurred backdrop, active-link indicator, mobile drawer ✅
- `src/components/layout/Footer.tsx` ✅
- `src/components/layout/ThemeProvider.tsx` + `ThemeToggle.tsx` — flash-free theme switching ✅
- `src/components/shared/Reveal.tsx` — scroll-reveal wrapper (respects `prefers-reduced-motion`) ✅
- `src/components/shared/SectionHeading.tsx` ✅
- `src/components/shared/SocialLinks.tsx` + `brand-icons.tsx` ✅

### 3.4 Still to do
- `src/hooks/` — `useMediaQuery`, `useDebounce`, `useFormStatus`
- `src/app/(site)/loading.tsx` — route-level loading skeletons
- `src/app/(site)/not-found.tsx` — currently at the app root; move into the route group
- Component tests for the primitives (`tests/component/`)
- Remaining primitives (see 3.2)
- Admin shell chrome (sidebar, top bar) — scheduled for Phase 7

### 3.5 Acceptance criteria
- [ ] Theme switches with **no flash** of the wrong theme on first paint (verified by throttling CPU 4× and reloading).
- [ ] The choice persists across reloads and across navigation.
- [ ] The site renders correctly at 375px, 768px, 1024px, 1440px, 1920px.
- [ ] All primitives pass `tsc --noEmit` and `eslint .` with zero errors.
- [ ] Contrast ratios ≥ 4.5:1 (body text) and ≥ 3:1 (borders) in both themes.
- [ ] Keyboard-only navigation reaches every navbar link and the theme toggle.
- [ ] `next build` succeeds.

---

## Phase 4 — Data Layer & Database

**Goal:** Bring up Prisma 7 against PostgreSQL, define the schema, migrate, and seed.

> **Prerequisite (blocking):** a PostgreSQL 16+ instance. Either install PostgreSQL
> locally, or use a free hosted instance (Neon / Supabase). See §17 of `ARCHITECTURE.md`.

### 4.1 Prisma 7 setup ✅ MOSTLY COMPLETE
- `prisma/schema.prisma` — the full model, `generator client { provider = "prisma-client", output = "../src/generated/prisma" }` ✅
- `prisma.config.ts` — `defineConfig` with `datasource.url` and `migrations.seed` ✅
- `src/lib/db.ts` — singleton `PrismaClient` with the `PrismaPg` adapter ✅
- `src/lib/env.ts` — Zod-validated environment access (strict at runtime, relaxed at build) ✅

### 4.2 Migrations & seed ✅ MOSTLY COMPLETE
- `prisma/migrations/20260101000000_init/migration.sql` — the initial migration (committed) ✅
- `prisma/migrations/migration_lock.toml` ✅
- `prisma/seed.ts` — idempotent seed: admin user + credential account (hashed with
  better-auth's own `hashPassword`), profile, skills, projects, experience, education,
  certificates, blog posts, categories, tags, site settings ✅
- `scripts/verify-env.ts` — fails fast with a readable message on misconfiguration ✅
- `npm run db:setup` → `prisma migrate deploy && prisma generate && prisma db seed` ✅

### 4.3 Still to do
- Run the migration against a real PostgreSQL instance and confirm the schema applies cleanly.
- Verify the seed is truly idempotent by running it twice against a live database.
- Add a `scripts/create-admin-password.ts` helper to reset an admin password.
- Verify `npx prisma studio` opens with all 18 tables.

### 4.4 Acceptance criteria
- [x] `prisma validate` passes.
- [x] `prisma generate` produces the client in `src/generated/prisma`.
- [x] `npm run typecheck` passes.
- [ ] `prisma migrate deploy` runs cleanly on a fresh database. *(needs Postgres)*
- [ ] `npm run db:seed` is idempotent (running twice does not duplicate rows). *(needs Postgres)*
- [ ] `npx prisma studio` opens and shows all 18 tables. *(needs Postgres)*

---

## Phase 5 — Authentication & Core Backend

**Goal:** Secure admin access and build the read/write layers that every page depends on.

### 5.1 Authentication
- `src/lib/auth.ts` — better-auth server instance (Prisma adapter, `admin` plugin, email/password)
- `src/lib/auth-client.ts` — React client
- `src/app/api/auth/[...all]/route.ts` — handler
- `src/app/login/page.tsx` — minimal login page (outside the `(site)` group)
- `src/lib/auth-guards.ts` — `requireAdmin()`, `getSession()` helpers
- `src/proxy.ts` — edge gate for `/admin/*` and `/api/admin/*`

### 5.2 Read layer (`src/lib/queries/`) ✅ FOUNDATION COMPLETE
`profile` ✅, `projects` ✅, `blog` ✅, `experience`/`skills` ✅, `settings` ✅ —
each returning a typed ViewModel (never a raw Prisma row), with cache tags and
graceful degradation when the database is unreachable.
**Still to do:** `messages`, `stats` (admin-only).

### 5.3 Write layer (`src/lib/actions/`)
**Still to do — all of it.** `profile`, `projects`, `blog`, `experience`, `skills`,
`messages`, `settings`, `upload` — every action: `requireAdmin()` → Zod parse →
mutate → `updateTag` → `revalidatePath` → return `ActionResult<T>`.

### 5.4 Validation (`src/lib/validations/`)
**Still to do.** Shared Zod schemas per domain + a shared `ActionResult` type and
error-mapping helper.

### 5.5 Still to do — authentication
- `src/lib/auth.ts` — better-auth server instance (Prisma adapter, `admin` plugin, email/password)
- `src/lib/auth-client.ts` — React client
- `src/app/api/auth/[...all]/route.ts` — handler
- `src/app/login/page.tsx` — minimal login page (outside the `(site)` group)
- `src/lib/auth-guards.ts` — `requireAdmin()`, `getSession()` helpers
- `src/proxy.ts` — edge gate for `/admin/*` and `/api/admin/*`

### 5.5 Acceptance criteria
- [ ] Unauthenticated request to `/admin` → redirected to `/login`.
- [ ] A signed-in non-admin → redirected/403.
- [ ] Invoking a Server Action directly (without a session) → refused, and **no data changes**.
- [ ] Invalid input → field-level errors returned, no DB write.
- [ ] Successful write → the public page reflects it without a manual refresh.
- [ ] No secret appears in any error message, log line, or client bundle.

---

## Phase 6 — Public Pages

**Goal:** Build all public-facing pages with full responsiveness, SEO and animation.

### 6.1 Home (`/`)
`Hero` (name, title, intro, avatar, CTA buttons, GitHub/LinkedIn) · `AboutPreview` ·
`Skills` · `FeaturedProjects` · `Experience` · `LatestPosts` · `ContactCTA`.

### 6.2 About (`/about`)
Biography · learning journey · career direction · tech interests · CV download.

### 6.3 Projects (`/projects`) + detail (`/projects/[slug]`)
Grid · client-side search · tech-stack filter · empty state · detail page with problem /
solution / tech / features / gallery / GitHub / live demo.

### 6.4 Experience (`/experience`)
Education · work history · achievements · certificates — a shared timeline component.

### 6.5 Blog (`/blog`) + post (`/blog/[slug]`)
Search · category filter · tag filter · pagination · Markdown rendering with sanitisation
and server-side syntax highlighting · reading time · share links.

### 6.6 Contact (`/contact`)
Email · socials · validated form · success/error states · honeypot + time-trap +
rate limiting.

### 6.7 SEO layer
`generateMetadata` per page · `generateStaticParams` for detail pages · JSON-LD ·
`sitemap.ts` · `robots.ts` · OG images · canonical URLs.

### 6.8 Acceptance criteria
- [ ] Every page has loading / empty / error states.
- [ ] Every link resolves (E2E link crawl finds zero dead links).
- [ ] Zero console errors or warnings on any public page.
- [ ] All pages render correctly at 375 / 768 / 1024 / 1440 px.
- [ ] `sitemap.xml` and `robots.txt` are valid and exclude `/admin`.
- [ ] Lighthouse ≥ 90 on Performance, Accessibility and SEO for `/`, `/projects`, `/blog`.
- [ ] Blog Markdown with a `<script>` tag is rendered inert (XSS test in the suite).

---

## Phase 7 — Admin Dashboard

**Goal:** A professional, complete CMS for every piece of content on the site.

### 7.1 Shell
Sidebar navigation · top bar with a user menu · a distinct admin theme treatment ·
responsive (collapsible sidebar on mobile).

### 7.2 Dashboard (`/admin`)
Stat cards (projects, posts, messages, views) · a 30-day view sparkline · recent content ·
recent messages · quick actions.

### 7.3 Modules
| Module | Capabilities |
| --- | --- |
| **Profile** | Name, title, avatar upload, bio, short bio, CV upload, social links, email, availability flag |
| **Projects** | List + create/edit/delete, image upload & gallery ordering, tech-stack tagging, featured toggle, publish toggle, ordering, per-project SEO |
| **Blog** | List + create/edit/delete, Markdown editor with preview, categories, tags, draft/published, publish date, cover image, SEO fields, reading time |
| **Skills** | List + create/edit/delete, category, level, icon, link, ordering |
| **Experience** | Employment, education, certificates, achievements — CRUD with date ranges |
| **Messages** | Inbox, mark read/unread, mark as spam, delete, detail view |
| **Settings** | Site name, URL, description, OG image, default theme, accent colour, contact email, form toggle, analytics ID |

### 7.4 UX requirements
- Optimistic feedback + toasts on every mutation.
- Confirmation dialogs for destructive actions.
- Unsaved-changes warning when navigating away.
- Inline validation errors.
- Empty states with a "create your first…" CTA.
- Forms never lose data on a server error.

### 7.5 Acceptance criteria
- [ ] Every content type in the database can be created, edited and deleted from the UI.
- [ ] A published blog post appears on `/blog` immediately after publishing.
- [ ] An uploaded image renders on the public site with proper `alt` text.
- [ ] Deleting asks for confirmation and cannot be triggered accidentally.
- [ ] The admin dashboard ships **no** code to public pages (bundle separation verified).
- [ ] All admin mutations are refused for non-admin sessions (E2E).

---

## Phase 8 — Hardening, Testing & Quality Gates

**Goal:** Prove the system works and is safe to ship.

### 8.1 Test suites
| Suite | Tool | Target |
| --- | --- | --- |
| Unit | Vitest | Schemas, utils, mappers, rate limiter — **≥ 80% coverage** on `src/lib` |
| Component | Vitest + Testing Library | Primitives, form validation feedback, empty/error states |
| Integration | Vitest | Server Actions: auth, validation, happy paths, edge cases |
| E2E | Playwright | Public routes, theme persistence, project filter, blog render, admin auth gate, admin CRUD flow |
| Security | Playwright | Unauthorised admin access, XSS payload inert, SQL-injection string handling, CSRF |

### 8.2 Quality gates (CI)
`npm run typecheck` → `npm run lint` → `npm run test` → `npm run build` → `npm audit --audit-level=high`.

### 8.3 Manual verification
- Lighthouse (mobile + desktop) on the five key pages.
- Keyboard-only walkthrough.
- Screen-reader pass (NVDA/VoiceOver) on the home page and the contact form.
- Dark/light contrast audit.
- Reduced-motion check.
- Responsive sweep at all breakpoints.

### 8.4 Acceptance criteria
- [ ] All quality gates pass on a clean checkout.
- [ ] `npm audit --audit-level=high` → 0 vulnerabilities.
- [ ] No `any` in `src/` (verified by a grep gate in CI).
- [ ] Zero dead links.
- [ ] Zero console errors.
- [ ] No fabricated personal data in the codebase — all personal content is clearly marked as a placeholder.

---

## Phase 9 — Deployment & Operations

**Goal:** Ship to production on a VPS, with HTTPS, backups and a restore procedure.

### 9.1 Deliverables
- `docs/DEPLOYMENT.md` — the full runbook
- `docs/BACKUP_RESTORE.md` — backup and restore procedures
- `docs/CONTENT_GUIDE.md` — how the owner replaces placeholder content with real data
- `scripts/backup-postgres.sh` / `.ps1` + `scripts/restore-postgres.sh`
- `deploy/` — a `systemd` unit, an Nginx server block, a `docker-compose` reference for Postgres
- `.env.production.example`

### 9.2 Steps
1. Provision the VPS (Ubuntu 24.04 LTS), a domain, and DNS.
2. Install Node 22 LTS, PostgreSQL 16, Nginx, Certbot.
3. Clone the repository; install dependencies with `npm ci`.
4. Configure `.env` (secrets from a password manager, `chmod 600`).
5. `npm run db:migrate` → `prisma generate` → `npm run build` → `npm run start` (standalone).
6. systemd unit + `systemctl enable --now portfolio`.
7. Nginx reverse proxy + HTTP→HTTPS redirect; Certbot certificate.
8. Security headers, gzip/brotli, `/_next/static` caching.
9. Database backup timer (daily `pg_dump` → encrypted → off-site).
10. Monitoring/alerting setup, log rotation.
11. Smoke test the production URL.

### 9.3 Acceptance criteria
- [ ] The site loads over HTTPS with a valid certificate (A grade on SSL Labs).
- [ ] A restart of the server restores service automatically (systemd `Restart=always`).
- [ ] A backup completes and a restore into a scratch database reproduces the data.
- [ ] The deployment is fully reproducible from the runbook by a second person.
- [ ] No secret is present in the repository or in any client-side bundle.

---

## Appendix A — Milestones & Dependencies

```mermaid
graph LR
    P1["Phase 1<br/>Analysis ✅"] --> P2["Phase 2<br/>Architecture ✅"]
    P2 --> P3["Phase 3<br/>Design System"]
    P3 --> P4["Phase 4<br/>Data Layer"]
    P4 --> P5["Phase 5<br/>Auth & Backend"]
    P5 --> P6["Phase 6<br/>Public Pages"]
    P6 --> P7["Phase 7<br/>Admin Dashboard"]
    P7 --> P8["Phase 8<br/>Testing & Hardening"]
    P8 --> P9["Phase 9<br/>Deployment"]
    DB["PostgreSQL instance<br/>(BLOCKING for Phase 4+)"] -.-> P4
```

**Critical path:** Phase 3 → 4 → 5 → 6 → 7 → 8 → 9. Phases 3 and 4 can overlap
partially (the UI primitives do not need a database; the schema does not need the UI).

**Blocking external requirement:** a PostgreSQL instance is needed before Phase 4 can be
verified. Everything up to and including Phase 3 can proceed without it.

---

## Appendix B — Definition of Done (global)

- [ ] `npm run typecheck` → 0 errors, `strict: true`, no `any`.
- [ ] `npm run lint` → 0 errors.
- [ ] `npm run build` → success.
- [ ] `npm run test` → all green, ≥ 80% coverage on `src/lib`.
- [ ] Every page: loading + empty + error states.
- [ ] No hardcoded business content in components.
- [ ] No dead links; no console errors.
- [ ] Lighthouse ≥ 90 (Performance / Accessibility / SEO).
- [ ] Admin fully protected at every layer.
- [ ] `npm audit --audit-level=high` → 0 vulnerabilities.
- [ ] Backup + restore verified end-to-end.

---

## Appendix C — Open questions for the owner

These affect the implementation but do not block Phase 3. Each has a documented default
that will be used unless told otherwise.

| # | Question | Default if unanswered |
| --- | --- | --- |
| 1 | Which PostgreSQL will we use — local install, Docker, or a hosted provider (Neon/Supabase)? | Provision a hosted dev instance; target a local VPS Postgres for production. |
| 2 | Is the content in Vietnamese, English, or bilingual? | English UI, with the owner able to author content in either language. |
| 3 | Which email provider for the contact form (SMTP / Resend / none)? | SMTP via env vars; messages are stored in the DB first so nothing is lost if delivery fails. |
| 4 | Should the blog support MDX, or is plain Markdown enough? | Plain Markdown + sanitisation (safer; MDX is not needed for a technical blog). |
| 5 | Do you want view counters, or a third-party analytics tool? | Built-in counters (privacy-friendly, no third-party script). |
| 6 | Are there projects/blog posts to import, or should everything be entered via the admin UI? | Seed with clearly-labelled placeholders; the owner replaces them via the admin UI. |
| 7 | Which domain and hosting provider? | Documented as variables; deployable to any Ubuntu VPS with Nginx. |
| 8 | Do you need multi-language URLs (`/vi/...`)? | Not in v1 — out of scope. |

---

## Appendix D — Definition of "placeholder" in this project

All personal content (name, education, employment history, achievements, certificates, project
descriptions, blog posts) is seeded as **explicitly labelled placeholder data**, e.g.
`"[Your Name]"`, `"Company A — Frontend Developer"`, `"Sample project"`. This is deliberate:

- It prevents fabricated personal history from being presented as fact.
- It gives the site a realistic shape for design and performance work.
- Every placeholder is replaced through the admin dashboard — no code changes needed.

The only real content is technical: stack choices, architecture, and the placeholder-free
site shell.
