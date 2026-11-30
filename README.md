# Personal Developer Portfolio

A production-ready developer portfolio built with Next.js 16 (App Router), React 19,
TypeScript (strict), Tailwind CSS v4, Prisma 7 and PostgreSQL — including a full
Admin Dashboard for managing every piece of content.

> **Status:** Phase 2 complete (architecture & planning). Implementation is in
> progress. See [`docs/DEVELOPMENT_PLAN.md`](./docs/DEVELOPMENT_PLAN.md) for the
> current phase and the acceptance criteria for each one.

### Phase status at a glance

| Phase | Status | Notes |
| --- | --- | --- |
| 1 — Repository Analysis | ✅ Complete | Empty greenfield workspace; toolchain audited |
| 2 — Architecture | ✅ Complete | Stack verified, schema designed, docs written, foundation built & verified |
| 3 — Design System & App Shell | 🟡 In progress | Tokens, core primitives, navbar/footer, theme switcher done. Remaining primitives, hooks, loading states still to do |
| 4 — Data Layer & Database | 🟡 In progress | Schema, migration SQL, seed, Prisma client all done. Live-DB verification blocked on provisioning PostgreSQL |
| 5 — Auth & Backend | ⬜ Not started | Requires Phase 4's live database |
| 6 — Public Pages | ⬜ Not started | Home page shell built; pages, SEO layer, animations to do |
| 7 — Admin Dashboard | ⬜ Not started | |
| 8 — Testing & Hardening | ⬜ Not started | Unit-test harness in place; E2E + CI to do |
| 9 — Deployment | ⬜ Not started | |

---

## Table of contents

- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Content](#content)
- [Deployment](#deployment)
- [Documentation](#documentation)

---

## Architecture

```mermaid
graph TD
    Browser["Browser"] --> Server["Next.js 16 App Router<br/>(RSC + Server Actions)"]
    Server --> Proxy["proxy.ts — route gate"]
    Proxy --> Auth["better-auth<br/>(session + admin role)"]
    Server --> Query["src/lib/queries/* — read layer"]
    Server --> Action["src/lib/actions/* — write layer"]
    Action --> Zod["Zod validation"]
    Action --> Auth
    Query --> Prisma["Prisma 7 + @prisma/adapter-pg"]
    Action --> Prisma
    Prisma --> DB[("PostgreSQL 16+")]
```

Three key principles:

1. **Reads and writes are separated.** Public reads live in `src/lib/queries/*`
   (cache-tagged). All mutations go through Server Actions in `src/lib/actions/*` —
   the only place that writes to the database.
2. **Server-first rendering.** The UI is React Server Components by default. Client
   Components are opt-in islands (theme switcher, mobile nav, forms).
3. **The database is the source of truth.** Even site settings and SEO live in the
   database. No business content is hardcoded in components.

Full details: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md).

---

## Tech stack

| Layer | Choice | Version |
| --- | --- | --- |
| Framework | Next.js (App Router) | 16.4.6 |
| UI | React / React DOM | 19.3.1 |
| Language | TypeScript (strict) | 5.9.3 |
| Styling | Tailwind CSS v4 (CSS-first tokens) | 4.3.5 |
| Animation | motion | 14.14.0 |
| Icons | lucide-react + inline brand SVGs | 1.84.0 |
| ORM | Prisma + `@prisma/adapter-pg` | 7.10.1 |
| Database | PostgreSQL | 16+ |
| Validation | Zod | 4.6.7 |
| Auth | better-auth (Prisma adapter, admin plugin) | 1.7.29 |
| Markdown | react-markdown + rehype-sanitize | 10.1.0 / 6.0.0 |
| Lint / Format | ESLint 9 (flat config) + Prettier | 9.39.5 / 3.10.1 |
| Tests | Vitest + Testing Library + Playwright | 5.1.2 / 16.3.3 / 1.65.1 |

> **Version notes.** Prisma 7 and Next.js 16 both carry breaking changes that are
> handled throughout the codebase and documented in
> [`docs/ARCHITECTURE.md` §2.6–2.7](./docs/ARCHITECTURE.md). `prisma@latest` on npm
> is an 8.x release candidate and is deliberately **not** used; `next-auth` is
> superseded by better-auth.

---

## Getting started

### Prerequisites

- Node.js **≥ 20.19** (the project targets Node 22 LTS — see `.nvmrc`)
- npm ≥ 10
- **PostgreSQL 16+** — either a local install, a Docker container, or a hosted
  instance (Neon / Supabase). There is no Docker or Postgres on the development
  machine yet, so one of these must be provisioned before Phase 4 can be verified.

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create the local environment file
cp .env.example .env.local    # Windows: copy .env.example .env.local

# 3. Point DATABASE_URL at your PostgreSQL instance, then:
npm run verify:env           # validates configuration, lists any warnings

# 4. Create the database schema, generate the client and seed demo data
npm run db:setup              # migrate deploy + generate + seed

# 5. Start the development server
npm run dev                   # http://localhost:3000
```

The seed creates an admin account from `SEED_ADMIN_EMAIL` /
`SEED_ADMIN_PASSWORD` (default `admin@example.com` / `ChangeMe123!` — change it).

---

## Project structure

```text
src/
├─ app/
│  ├─ (site)/                  # Public site — route group, own layout
│  │  ├─ page.tsx              # Home
│  │  ├─ about/ projects/ experience/ blog/ contact/
│  ├─ admin/                   # Admin dashboard — route group, auth-guarded
│  ├─ api/                     # Route handlers (auth, files, revalidate)
│  ├─ globals.css              # Tailwind v4 @theme design tokens
│  └─ layout.tsx               # Root layout: fonts, theme bootstrap script
├─ components/
│  ├─ ui/                      # Design-system primitives (no business logic)
│  ├─ layout/                  # Navbar, Footer, ThemeProvider, Container
│  ├─ sections/ projects/ blog/ experience/ skills/ contact/
│  ├─ admin/                   # Admin-only UI
│  └─ shared/                  # SectionHeading, SocialLinks, Reveal, brand icons
├─ lib/
│  ├─ queries/                 # Read layer (cache-tagged)
│  ├─ actions/                 # Write layer (Server Actions)
│  ├─ validations/             # Zod schemas shared by client + server
│  ├─ utils/                   # cn, format, slug
│  ├─ auth.ts  db.ts  env.ts  logger.ts  errors.ts
├─ generated/prisma/           # Prisma 7 generated client (git ignored)
└─ config/                     # Static app config (navigation)
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build (`output: standalone`) |
| `npm run start` | Run the standalone production server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` / `lint:fix` | ESLint (flat config) |
| `npm run format` / `format:check` | Prettier |
| `npm run test` / `test:watch` / `test:coverage` | Vitest |
| `npm run test:e2e` | Playwright |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` | Create + apply a dev migration |
| `npm run db:deploy` | Apply pending migrations (production) |
| `npm run db:seed` | Seed demo data (idempotent) |
| `npm run db:setup` | migrate deploy + generate + seed |
| `npm run db:studio` | Prisma Studio |
| `npm run verify:env` | Validate the environment configuration |
| `npm run audit` | `npm audit --audit-level=high` |
| `npm run check` | typecheck → lint → test → build |

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `BETTER_AUTH_SECRET` | ✅ | ≥ 32 chars; signs sessions |
| `BETTER_AUTH_URL` | ✅ | Canonical app URL |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Public URL (metadata, sitemap, OG) |
| `REVALIDATE_SECRET` | ✅ | Shared secret for `/api/revalidate` |
| `SHADOW_DATABASE_URL` | ➖ | Shadow DB for `prisma migrate dev` |
| `SMTP_*` / `RESEND_API_KEY` | ➖ | Contact-form email delivery |
| `CONTACT_TO_EMAIL` | ➖ | Where contact messages are delivered |
| `UPLOAD_DIR` / `MAX_UPLOAD_MB` | ➖ | Upload storage (default `./public/uploads`, 5 MB) |
| `LOG_LEVEL` | ➖ | `debug` \| `info` \| `warn` \| `error` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | ➖ | Seed-only admin credentials |

See [`.env.example`](./.env.example) for the annotated template. Secrets are never
committed and never reach the client bundle — all environment access goes through
`src/lib/env.ts` (Zod-validated, `server-only`).

---

## Content

All personal content is **placeholder data**, clearly labelled (`[Your Name]`,
`[Company A]`, `Sample Project Alpha`, …). Nothing is fabricated as fact.

Replace everything through the Admin Dashboard once it is built — no code changes
are needed. See [`docs/CONTENT_GUIDE.md`](./docs/CONTENT_GUIDE.md) (coming with
Phase 7).

---

## Deployment

Production targets a single Ubuntu VPS with Nginx and systemd, using the Next.js
standalone output. Full runbook: [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)
(coming with Phase 9).

---

## Documentation

| Document | Contents |
| --- | --- |
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Stack, rendering strategy, data model, auth model, design system, security model, SEO/performance, ADRs, risk register |
| [`docs/DEVELOPMENT_PLAN.md`](./docs/DEVELOPMENT_PLAN.md) | Phased plan with acceptance criteria and the phase status |
| `docs/DEPLOYMENT.md` | VPS, Nginx, HTTPS runbook (Phase 9) |
| `docs/BACKUP_RESTORE.md` | Backup & restore procedures (Phase 9) |
| `docs/CONTENT_GUIDE.md` | How to replace placeholder content (Phase 7) |

---

## License

Private project. All rights reserved.
