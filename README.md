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
| 3 — Design System & App Shell | ✅ Complete | Tokens, primitives, navbar/footer, theme switcher, i18n switcher all done |
| 4 — Data Layer & Database | ✅ Complete | Schema, migrations, seed, Prisma client — verified against a live database |
| 5 — Auth & Backend | ✅ Complete | better-auth (Prisma adapter + admin plugin), three-tier gate, Server Actions |
| 6 — Public Pages | ✅ Complete | Home, about, projects, experience, blog, contact — bilingual (EN/VI) |
| 7 — Admin Dashboard | ✅ Complete | Dashboard, projects, blog, skills, experience, profile, settings, messages, account |
| 8 — Testing & Hardening | 🟡 In progress | Vitest harness in place; full E2E suite still to do |
| 9 — Deployment | ✅ Complete | **Live at `https://vanhiendev.ap.vn`** — see [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) |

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
  instance (Neon / Supabase).

> **No PostgreSQL installed? No problem.**
> The project ships an embedded PostgreSQL server based on
> [PGlite](https://pglite.dev) — real PostgreSQL compiled to WebAssembly,
> served over the standard Postgres wire protocol. The application, the Prisma
> CLI and `psql` all talk to it unchanged, so no system software is required.
> See [Embedded database (PGlite)](#embedded-database-pglite).

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Create the local environment file
cp .env.example .env.local    # Windows: copy .env.example .env.local

# 3. Start the embedded PostgreSQL server (terminal 1)
npm run db:server             # listens on 127.0.0.1:5432

# 4. Point DATABASE_URL at your database, then:
npm run verify:env            # validates configuration, lists any warnings

# 5. Create the schema, generate the client and seed demo data
npm run db:setup              # migrate deploy + generate + seed

# 6. Start the development server (terminal 2)
npm run dev                   # http://localhost:3000
```

The seed creates an admin account from `SEED_ADMIN_EMAIL` /
`SEED_ADMIN_PASSWORD` (default `admin@example.com` / `ChangeMe123!` — change it).

### Embedded database (PGlite)

`npm run db:server` starts a PGlite-backed PostgreSQL server:

| | |
| --- | --- |
| Connection string | `postgresql://postgres:postgres@127.0.0.1:5432/portfolio?schema=public` |
| Data directory | `.pglite/` (gitignored, survives restarts) |
| Postgres version | 19.0 |

Because it speaks the real wire protocol, the whole toolchain works normally:

```bash
npm run db:server              # start the server
npm run db:server:reset        # start it with a fresh, empty database
npm run db:setup               # migrate deploy + generate + seed
npx prisma studio              # browse the data in a GUI
```

To use a real PostgreSQL server instead, point `DATABASE_URL` at it and set
`DATABASE_SSL` accordingly:

| `DATABASE_SSL` | Behaviour |
| --- | --- |
| `disable` | No TLS handshake (the local PGlite server) |
| `no-verify` | TLS, server certificate not validated — development default |
| `verify-full` | TLS with full certificate validation — production default |

---

## Project structure

```text
src/
├─ app/
│  ├─ (site)/                  # Public site — route group, own layout
│  │  ├─ page.tsx              # Home
│  │  ├─ about/ projects/ experience/ blog/ contact/
│  ├─ admin/                   # Admin dashboard — route group, auth-guarded
│  │  ├─ account/              # Password change + active sessions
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
| `npm run build` | Production build (`output: standalone`) + copy the static assets into the bundle |
| `npm run start` | Run the standalone production server (expects the env vars in the process environment) |
| `npm run preview` | Run the built standalone server locally with `.env.local` loaded — a deployment smoke test |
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
| `npm run db:server` | Start the embedded PGlite PostgreSQL server |
| `npm run db:server:reset` | Start it with a fresh, empty database |
| `npm run db:studio` | Prisma Studio |
| `npm run verify:env` | Validate the environment configuration |
| `npm run audit` | `npm audit --audit-level=high` |
| `npm run check` | typecheck → lint → test → build |

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `DATABASE_SSL` | ➖ | `disable` \| `no-verify` \| `verify-full` (default: `verify-full` in production, `no-verify` otherwise) |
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

**The site is live at <https://vanhiendev.ap.vn>.**

| | |
| --- | --- |
| Public site | `https://vanhiendev.ap.vn/en` · `https://vanhiendev.ap.vn/vi` |
| Admin dashboard | `https://vanhiendev.ap.vn/login` → `https://vanhiendev.ap.vn/admin` |
| Server | `125.212.251.93` — Debian 10, 2 vCPU / 2 GB RAM |
| App | Next.js standalone on `127.0.0.1:3001`, managed by systemd (`portfolio.service`) |
| Proxy | nginx on :80/:443, TLS via acme.sh + ZeroSSL |
| Database | PostgreSQL 16 in Docker (`portfolio_postgres`), loopback-only on `:5433` |

> **Build on this server must use `next build --webpack`.** Debian 10 ships
> glibc 2.28; Next.js 16's Turbopack native binding needs glibc ≥ 2.29.

> **The standalone output does not include `.next/static` or `public/`.**
> `npm run build` copies both into `.next/standalone/`. Without that step the
> deployed site loads no JavaScript and the contact form silently does
> nothing.

The full runbook — host preparation, the systemd unit, the nginx vhost, the
certificate, backups and the update procedure — is in
[`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

### The browser's built-in translator

Microsoft Edge ships a built-in translator (the `LanguageDetector` API) that
rewrites the document's text nodes behind React's back. React 19 keeps a
pointer to the node that should come *before* the node it wants to insert;
once the translator replaces that node, the next render throws:

```
NotFoundError: Failed to execute 'insertBefore' on 'Node':
The node before which the new node is to be inserted is not a child of this node.
```

The admin area opts out of translation entirely (`translate="no"` on `<html>`
plus `<meta name="google" content="notranslate">`), and a small inline guard
(`src/lib/dom-guard-script.ts`) makes `Node.insertBefore` append instead of
throwing when the reference node has vanished. The public site keeps the
translator enabled — it is genuinely bilingual — and relies on the guard.

### The theme survives a language switch

Switching the language remounts the root layout, which re-runs the blocking
theme bootstrap script in `<head>`. That script is **idempotent** — it only
applies a theme when the document does not have one yet — and it reads the
preference from `localStorage`, falling back to the `theme` cookie so the
choice survives a full navigation and works in private browsing.
`ThemeProvider` re-asserts the stored preference after hydration and reads
the applied theme straight from the DOM through `useSyncExternalStore`, so
React never disagrees with the document.

### Internationalisation

The site is bilingual. Every public route lives under a locale segment:

| URL | Language |
| --- | --- |
| `/en`, `/en/about`, `/en/projects`, … | English |
| `/vi`, `/vi/about`, `/vi/projects`, … | Vietnamese |

`src/proxy.ts` redirects any unprefixed path to `/{locale}`, choosing the
locale from the `NEXT_LOCALE` cookie and falling back to the
`Accept-Language` header. The switcher in the navbar and the footer keeps the
current sub-path when switching and remembers the choice in the cookie.

> **Deployment note** — `next build` renders every locale at build time, so the
> database must be reachable while building. A build against an unreachable
> database fails loudly instead of silently prerendering 404 pages.
>
> The standalone output does **not** include `.next/static` or `public/`;
> `npm run build` copies both into `.next/standalone/`. Without that step the
> deployed site loads no JavaScript and the contact form silently does
> nothing.

---

## Documentation

| Document | Contents |
| --- | --- |
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Stack, rendering strategy, data model, auth model, design system, security model, SEO/performance, ADRs, risk register |
| [`docs/DEVELOPMENT_PLAN.md`](./docs/DEVELOPMENT_PLAN.md) | Phased plan with acceptance criteria and the phase status |
| `docs/DEPLOYMENT.md` | VPS, Nginx, HTTPS, systemd and backup runbook |
| `docs/BACKUP_RESTORE.md` | Backup & restore procedures (Phase 9) |
| `docs/CONTENT_GUIDE.md` | How to replace placeholder content (Phase 7) |

---

## License

Private project. All rights reserved.
