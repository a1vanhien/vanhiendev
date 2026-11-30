# ARCHITECTURE.md — Personal Developer Portfolio

> **Status:** Proposed (Phase 2) — awaiting approval before implementation.
> **Owner:** Senior Full-stack Engineer
> **Last updated:** 2026-11-30

---

## 1. Context & Goals

A production-ready personal developer portfolio that serves four audiences:

| Audience | Primary need | Key surface |
| --- | --- | --- |
| Recruiters / hiring managers | Fast proof of competence | Home, Projects, Experience, CV |
| Clients | Evidence of delivery + contact path | Projects detail, Contact |
| Other developers | Depth of technical writing | Blog, About |
| Site owner | Full control without redeploy | Admin Dashboard |

### Non-goals (v1)

- No multi-tenant / multi-author support (single-owner portfolio).
- No public comments or user accounts on the blog.
- No built-in analytics vendor SDK (see §11 — Pluggable view counters instead).
- No i18n at launch (content is Vietnamese/English copy authored by the owner).

---

## 2. Technology Stack (version-verified 2026-11-30)

Versions below were resolved against the npm registry and the vendor changelogs on the
date above. **Compatibility notes** are recorded because several of these releases carry
breaking changes that affect how the project must be scaffolded.

### 2.1 Runtime & Core

| Package | Version | Notes |
| --- | --- | --- |
| Node.js | ≥ 20.19.0 | Prisma 7 minimum. Local machine has v26.13.1 ✅ |
| npm | ≥ 10 | Local has 11.20.0 ✅ |
| TypeScript | **5.9.3** | Deliberately *not* TS 7.0.2 (latest): the React/ESLint/Prisma toolchain has not converged on TS 7 yet. 5.9.3 satisfies Prisma's `>=5.4` and Next 16's `>=5.1`. |
| Next.js | **16.4.6** | App Router. Turbopack is the default bundler. `next lint` was **removed** in v16 → ESLint runs via the ESLint CLI directly. |
| React / React DOM | **19.3.1 / 19.3.1** | App Router in Next 16 uses the React 19.2+ line (View Transitions, `useEffectEvent`). |
| `eslint-config-next` | **16.4.6** | Ships **Flat Config** by default in v16 → `eslint.config.mjs`. |
| ESLint | **9.39.5** | v10 not yet adopted by `eslint-config-next`. |
| Prettier | **3.10.1** | |

### 2.2 Styling, Motion, Icons

| Package | Version | Notes |
| --- | --- | --- |
| Tailwind CSS | **4.3.5** | v4 is CSS-first: no `tailwind.config.js`. Design tokens live in `@theme` inside `globals.css`. |
| `@tailwindcss/postcss` | **4.3.5** | Required PostCSS plugin for v4. |
| `@tailwindcss/typography` | **0.5.20** | Prose styles for blog body content. |
| `motion` | **14.14.0** | The successor package to `framer-motion` (same author/API family, `motion/react` entrypoint). `framer-motion@14.14.0` is published but is now the legacy alias; `motion` is the actively maintained package and is API-compatible with the requested Framer Motion feature set. |
| `lucide-react` | **1.84.0** | Tree-shakeable icon set. |
| `clsx` + `tailwind-merge` | 2.1.1 / 3.7.1 | `cn()` class merge helper. |

### 2.3 Data & Validation

| Package | Version | Notes |
| --- | --- | --- |
| Prisma ORM | **7.10.1** | ⚠️ See §2.6 — major breaking changes vs. v6. `latest` on npm is `8.0.0-rc.36` (release candidate) and is **deliberately not used**. |
| `@prisma/client` | **7.10.1** | |
| `@prisma/adapter-pg` | **7.10.1** | **Required** — v7 mandates a driver adapter for every database. |
| `pg` | 8.16.x | PostgreSQL driver used by the adapter. |
| Zod | **4.6.7** | v4 (breaking vs. v3: `z.string().email()` → `z.email()`, error map API changes). |
| `react-markdown` | **10.1.0** | Renders Markdown **server-side** — no client-side MDX/eval surface. |
| `remark-gfm` | 4.0.1 | GitHub-flavoured Markdown (tables, task lists). |
| `rehype-sanitize` | **6.0.0** | **Mandatory** — sanitises the Markdown AST before rendering (XSS defence-in-depth). |
| `rehype-highlight` + `highlight.js` | 7.0.2 / 11.12.0 | Server-side syntax highlighting, no client JS cost. |

### 2.4 Authentication & Authorization

| Package | Version | Rationale |
| --- | --- | --- |
| **better-auth** | **1.7.29** | Chosen over Auth.js v5 (still `5.0.0-beta.32`) and over `next-auth@4.24.15` (v4 is the legacy major). better-auth is stable, has a first-class **Prisma adapter** (`@better-auth/prisma-adapter@1.7.29`), supports **Next 16** (`next: ^14 \|\| ^15 \|\| ^16`) and **Prisma 7** (`prisma: ^5 \|\| ^6 \|\| ^7`), React 19, and provides a built-in `admin` plugin (roles, bans) which maps directly to our Admin Dashboard requirements. Its `zod: ^4.5.4` dependency is satisfied by our zod 4.6.7. |
| `jose` | 6.2.18 | JWT utilities (used indirectly by better-auth; pinned for explicit session/edge signing where needed). |
| `bcryptjs` | 3.0.3 | Password hashing for the seeded admin account. |

> **Rejected alternatives:** `next-auth@5.0.0-beta.32` (beta status, unstable API surface), `next-auth@4` (legacy, no App-Router-native v5 features), Clerk (SaaS lock-in, external dependency, not in the requested stack).

### 2.5 Tooling

| Package | Version | Purpose |
| --- | --- | --- |
| `tsx` | 4.23.15 | Runs the TypeScript seed script. |
| `vitest` | 5.1.2 | Unit tests (validation schemas, business logic, utils). |
| `@vitest/coverage-v8` | 5.1.2 | Coverage reporting. |
| `@testing-library/react` | 16.3.3 | Component tests. |
| `playwright` | 1.65.1 | E2E smoke tests (public pages + admin auth gate). |
| `sharp` | 0.35.6 | Server-side image optimization for local uploads in production. |
| `dotenv` | 18.0.10 | Required — Prisma 7 no longer auto-loads `.env` for the CLI. |

### 2.6 ⚠️ Prisma 7 breaking changes that shape the architecture

Verified against the official Prisma 7 upgrade guide:

1. **ESM only** → `package.json` needs `"type": "module"`, `tsconfig` needs
   `"module": "ESNext"`, `"moduleResolution": "bundler"`.
2. **New `prisma-client` generator** → `output` is **required**; the client is no longer
   generated into `node_modules`. We generate into `src/generated/prisma` (gitignored).
3. **Driver adapters are mandatory** → `new PrismaClient({ adapter: new PrismaPg({...}) })`.
   Connection-pool behaviour now comes from `pg` (no 5s connect timeout by default).
4. **`prisma.config.ts` replaces `url`/`directUrl` in the schema** and hosts the
   `seed` command. Env vars must be loaded explicitly (`dotenv/config`).
5. **No implicit `.env` loading** → `dotenv` is now a hard dependency.
6. **Seeding is no longer automatic** after `migrate dev` → run `prisma db seed` explicitly.
7. **`migrate dev` / `db push` no longer auto-run `prisma generate`** → the generate step
   must be explicit (we wire it into the npm scripts).
8. **`prisma-client-js` is deprecated**, `Prisma.validator` is removed
   → use TypeScript's `satisfies` for input validation.
9. **SSL validation is now strict** (the Rust engine is gone) → production TLS must use a
   real certificate chain, or `ssl: { rejectUnauthorized: false }` (dev-only, documented).

### 2.7 ⚠️ Next.js 16 breaking changes that shape the architecture

1. **`middleware.ts` → `proxy.ts`**, export renamed to `proxy`, runs on the Node.js runtime.
   *Decision:* the admin route guard is implemented in `proxy.ts` for fast rejection **and**
   re-verified server-side in the admin layout + every Server Action (defence in depth —
   the proxy is an optimisation, not the security boundary).
2. **`params` / `searchParams` are async** → `const { slug } = await params;`.
3. **`cookies()` / `headers()` / `draftMode()` are async**.
4. **`revalidateTag(tag)` requires a second `cacheLife` argument** → we use
   `updateTag()` inside Server Actions (read-your-writes semantics) and
   `revalidateTag(tag, 'max')` elsewhere.
5. **`next lint` removed** → `eslint .` in CI.
6. **Turbopack is the default** for dev *and* build.
7. **`next/image`**: `images.domains` → `images.remotePatterns`; local `src` with query
   strings requires `images.localPatterns`; local-IP optimization is blocked by default.
8. **Node 20.9+ / TypeScript 5.1+** required; Chrome/Edge/Firefox 111+, Safari 16.4+.
9. `serverRuntimeConfig` / `publicRuntimeConfig` removed → environment variables only.

---

## 3. High-Level Architecture

```mermaid
graph TD
    Browser["Browser (Client Components)"]
    Server["Next.js 16 App Router<br/>(RSC + Server Actions)"]
    Proxy["proxy.ts<br/>(route gate, Node runtime)"]
    Auth["better-auth<br/>(session + admin role)"]
    Query["src/lib/queries/*<br/>(read layer, cached)"]
    Action["src/lib/actions/*<br/>(write layer, validated)"]
    Zod["Zod schemas<br/>(src/lib/validations)"]
    Prisma["Prisma Client 7<br/>@prisma/adapter-pg"]
    DB[("PostgreSQL 16+")]
    Mail["SMTP / Resend<br/>(contact form delivery)"]

    Browser -->|RSC payload / fetch| Server
    Browser -->|Server Action| Server
    Server --> Proxy
    Proxy --> Auth
    Server --> Query
    Server --> Action
    Action --> Zod
    Action --> Auth
    Query --> Prisma
    Action --> Prisma
    Action --> Mail
    Prisma --> DB
```

### 3.1 Architectural principles

1. **Read and write paths are separated.** Public reads go through `src/lib/queries/*`
   (cache-friendly, no side effects). All writes go through Server Actions in
   `src/lib/actions/*` and are the *only* place that touches the database for mutations.
2. **Server-first rendering.** The overwhelming majority of the UI is React Server
   Components. Client Components are opt-in via `"use client"` and are limited to
   interactive islands (theme switcher, mobile nav, project filter, contact form, admin
   editors).
3. **Data is never hardcoded in components.** Components receive typed props; all
   business content originates from the database (seeded with placeholders).
4. **The database is the single source of truth.** Even site-level settings (SEO,
   social links, theme defaults) live in `site_settings`.
5. **Validation is duplicated by design.** The same Zod schema runs in the client form
   (instant feedback) and on the server (the security boundary).
6. **No `any`.** Prisma-generated types flow into DTO mappers that normalise database
   rows into view models consumed by components.

### 3.2 Rendering strategy per route

| Route | Strategy | Cache | Reason |
| --- | --- | --- | --- |
| `/` | Static + ISR | `revalidateTag('site', 'max')` | Content changes only via admin |
| `/about` | Static | — | Rarely changes |
| `/projects`, `/projects/[slug]` | Static + ISR | `revalidateTag('projects', 'max')` | Slug list is known at build |
| `/experience` | Static | — | Rarely changes |
| `/blog`, `/blog/[slug]` | Static + ISR | `revalidateTag('blog', 'max')` | Published posts only |
| `/contact` | Static shell + dynamic action | — | Form posts to a Server Action |
| `/admin/**` | **Dynamic** | `no-store` | Session-dependent, must never be cached or prerendered |
| `/sitemap.xml`, `/robots.txt` | Dynamic (revalidated) | `revalidateTag('sitemap','max')` | Must reflect the latest content |
| `/api/contact` | Dynamic Route Handler | — | Only if a no-JS fallback is needed |

> **Draft preview:** blog drafts are only visible under `/admin/blog/[id]/preview` with an
> authenticated session, never on the public route.

---

## 4. Folder Structure

```text
vanhiendev/
├─ public/
│  ├─ images/                     # Static seed imagery (git tracked)
│  ├─ icons/                      # favicons, OG fallback, PWA icons
│  └─ uploads/                    # Admin-uploaded media (git ignored, served via /api/files)
│
├─ prisma/
│  ├─ schema.prisma               # Single source of truth for the data model
│  ├─ migrations/                 # Versioned migrations (committed)
│  └─ seed.ts                     # Idempotent demo seed
│
├─ scripts/
│  ├─ verify-env.ts               # Fails fast on missing/invalid env vars
│  ├─ backup-postgres.ps1         # Windows backup helper
│  ├─ backup-postgres.sh          # Linux/VPS backup helper
│  └─ restore-postgres.sh
│
├─ docs/
│  ├─ ARCHITECTURE.md             # This file
│  ├─ DEVELOPMENT_PLAN.md         # Phased execution plan
│  ├─ DEPLOYMENT.md               # VPS + Nginx + HTTPS runbook
│  ├─ BACKUP_RESTORE.md           # Backup / restore procedures
│  └─ CONTENT_GUIDE.md            # How the owner fills in real content
│
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx               # Root layout: fonts, theme script, providers
│  │  ├─ globals.css              # Tailwind v4 @theme design tokens
│  │  ├─ (site)/                  # Route group: public site (own layout + navbar/footer)
│  │  │  ├─ layout.tsx
│  │  │  ├─ page.tsx              # Home
│  │  │  ├─ about/page.tsx
│  │  │  ├─ projects/page.tsx
│  │  │  ├─ projects/[slug]/page.tsx
│  │  │  ├─ experience/page.tsx
│  │  │  ├─ blog/page.tsx
│  │  │  ├─ blog/[slug]/page.tsx
│  │  │  └─ contact/page.tsx
│  │  ├─ admin/                   # Route group: admin dashboard (own layout, auth-guarded)
│  │  │  ├─ layout.tsx            # Session + role check
│  │  │  ├─ page.tsx              # Dashboard overview
│  │  │  ├─ profile/page.tsx
│  │  │  ├─ projects/{page,new,edit}/…
│  │  │  ├─ blog/{page,new,edit,preview}/…
│  │  │  ├─ skills/page.tsx
│  │  │  ├─ experience/page.tsx
│  │  │  ├─ messages/page.tsx
│  │  │  └─ settings/page.tsx
│  │  ├─ api/
│  │  │  ├─ auth/[...all]/route.ts   # better-auth handler
│  │  │  ├─ files/[...path]/route.ts  # secure serving of /public/uploads
│  │  │  └─ revalidate/route.ts      # on-demand revalidation (signed)
│  │  ├─ sitemap.ts
│  │  ├─ robots.ts
│  │  ├─ icon.tsx / apple-icon.tsx    # Generated favicons
│  │  ├─ manifest.ts
│  │  ├─ opengraph-image.tsx         # Dynamic OG image
│  │  ├─ error.tsx / global-error.tsx / not-found.tsx
│  │  └─ loading.tsx
│  │
│  ├─ components/
│  │  ├─ ui/                      # Design-system primitives (no business logic)
│  │  │  ├─ button.tsx  card.tsx  badge.tsx  input.tsx  textarea.tsx  select.tsx
│  │  │  ├─ dialog.tsx  dropdown-menu.tsx  tabs.tsx  table.tsx  toast.tsx
│  │  │  ├─ skeleton.tsx  empty-state.tsx  error-state.tsx  pagination.tsx
│  │  │  └─ index.ts
│  │  ├─ layout/                  # Navbar, Footer, ThemeProvider, ThemeToggle, Container
│  │  ├─ sections/                # Home page sections (hero, skills, projects, …)
│  │  ├─ projects/                # ProjectCard, ProjectGrid, ProjectFilter, TechStack
│  │  ├─ blog/                    # PostCard, PostList, MarkdownRenderer, TagFilter
│  │  ├─ experience/              # Timeline, EducationItem, CertificateItem
│  │  ├─ contact/                 # ContactForm (client island)
│  │  ├─ admin/                   # Admin-only UI (DataTable, ImageUploader, StatCard, …)
│  │  └─ shared/                  # SectionHeading, SocialLinks, Reveal (animation wrapper)
│  │
│  ├─ lib/
│  │  ├─ db.ts                    # PrismaClient singleton + adapter
│  │  ├─ auth.ts                  # better-auth server instance
│  │  ├─ auth-client.ts           # better-auth React client
│  │  ├─ env.ts                   # Zod-validated process.env access
│  │  ├─ logger.ts                # Structured logging (no secrets)
│  │  ├─ errors.ts                # Typed error classes + ActionResult<T>
│  │  ├─ actions/                 # Server Actions (write layer)
│  │  │  ├─ profile.ts  projects.ts  blog.ts  experience.ts
│  │  │  ├─ skills.ts   messages.ts settings.ts  upload.ts
│  │  ├─ queries/                 # Read layer (cache-friendly)
│  │  │  ├─ profile.ts  projects.ts  blog.ts  experience.ts
│  │  │  ├─ skills.ts   messages.ts  settings.ts  stats.ts
│  │  ├─ validations/             # Zod schemas shared by client + server
│  │  │  ├─ common.ts  profile.ts  project.ts  blog.ts  experience.ts
│  │  │  ├─ message.ts settings.ts  auth.ts
│  │  ├─ utils/                   # cn, slugify, formatDate, formatRelativeTime, readingTime
│  │  ├─ seo/                     # metadata builders, JSON-LD helpers
│  │  ├─ rate-limit.ts            # In-memory + DB-backed limiter for contact form
│  │  ├─ upload.ts                # File validation (type/size), storage abstraction
│  │  └─ mail.ts                  # Transactional email (contact form)
│  │
│  ├─ hooks/                      # useTheme, useMediaQuery, useDebounce, useFormStatus
│  ├─ types/                      # Shared ViewModel types, DTOs
│  ├─ generated/prisma/           # Prisma 7 generated client (git ignored)
│  └─ config/                     # site.config.ts (static app config, non-content)
│
├─ tests/
│  ├─ unit/                       # Vitest: zod schemas, utils, slug, mappers
│  ├─ component/                  # Vitest + Testing Library
│  └─ e2e/                        # Playwright: public routes + admin gate
│
├─ .env.example
├─ .env.local                     # git ignored
├─ prisma.config.ts               # Prisma 7 config (datasource url + seed)
├─ next.config.ts
├─ eslint.config.mjs
├─ postcss.config.mjs
├─ tsconfig.json
├─ package.json
└─ README.md
```

### 4.1 Route group rationale

- `(site)` and `admin` are **route groups** → both render inside the root layout without
  changing the URL. This lets the site layout own the public Navbar/Footer and the admin
  layout own the dashboard chrome, with zero duplication.
- `admin` has **no public URL overlap** and is excluded from the sitemap via
  `robots.ts` (`Disallow: /admin`).

---

## 5. Data Model (PostgreSQL)

Designed with Prisma 7 (`provider = "prisma-client"`, explicit `output`). Full DDL lives in
[`prisma/schema.prisma`](../prisma/schema.prisma).

### 5.1 Entity relationship

```mermaid
erDiagram
    User ||--o{ Session : "has"
    User ||--o{ Account : "has"
    User ||--o| Profile : "owns"
    Profile ||--o{ Education : "has"
    Profile ||--o{ Experience : "has"
    Profile ||--o{ Certificate : "has"
    Project ||--o{ ProjectImage : "has"
    Project ||--o{ ProjectSkill : "uses"
    Skill ||--o{ ProjectSkill : "tagged"
    BlogPost }o--|| BlogCategory : "belongs to"
    BlogPost }o--o{ BlogTag : "tagged via"
    BlogPost ||--o{ BlogPostTag : "joins"
    BlogTag ||--o{ BlogPostTag : "joins"
    ContactMessage }o--|| SiteSettings : "site-wide"
```

### 5.1.1 Brief requirement → implementation mapping

| Brief requirement | Prisma model | Physical table | Status |
| --- | --- | --- | --- |
| `users` | `User` | `user` | ⚠️ Renamed to satisfy better-auth's adapter contract (see §5.2) |
| `profile` | `Profile` | `profile` | ✅ |
| `projects` | `Project` | `project` | ✅ |
| `project_images` | `ProjectImage` | `project_image` | ✅ |
| `skills` | `Skill` | `skill` | ✅ |
| `experiences` | `Experience` | `experience` | ✅ |
| `educations` | `Education` | `education` | ✅ |
| `certificates` | `Certificate` | `certificate` | ✅ |
| `blog_posts` | `BlogPost` | `blog_post` | ✅ |
| `blog_categories` | `BlogCategory` | `blog_category` | ✅ |
| `blog_tags` | `BlogTag` | `blog_tag` | ✅ |
| `blog_post_tags` | `BlogPostTag` | `blog_post_tag` | ✅ |
| `contact_messages` | `ContactMessage` | `contact_message` | ✅ |
| `site_settings` | `SiteSettings` | `site_settings` | ✅ |
| *(implied by Auth)* | `Session` | `session` | ➕ Added by better-auth |
| *(implied by Auth)* | `Account` | `account` | ➕ Added by better-auth |
| *(implied by Auth)* | `Verification` | `verification` | ➕ Added by better-auth |
| *(implied by the tech filter)* | `ProjectSkill` | `ProjectSkill` | ➕ Join table linking projects ↔ skills |

**18 tables in total** — 14 from the brief (one renamed), plus 3 auth tables and 1
join table required by the project↔skill filtering feature.

### 5.2 Table specifications

#### `user` — authentication principals

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `name` | `text` | |
| `email` | `text` | **unique** — normalised to lower case on write |
| `emailVerified` | `boolean` | |
| `image` | `text?` | |
| `role` | `text` | `admin` \| `user` — backs the admin gate |
| `banned` / `banReason` / `banExpires` | | better-auth `admin` plugin fields |
| `createdAt` / `updatedAt` | `timestamptz` | |

> **Model names follow better-auth's Prisma adapter**, not the brief's plural names.
> The adapter looks up models by their exact singular names (`user`, `session`,
> `account`, `verification`) and maps them to lower-case physical tables via
> `@map("user")`, `@map("session")`, etc. The brief's `users` table is therefore
> implemented as the `user` model — the physical table is `"user"`.
>
> The adapter also expects a `role` column on the user model, which the brief
> requires for admin authorization. This is the one place the implementation
> follows better-auth's contract over the brief's naming.
>
> The remaining tables in the brief keep their plural Prisma model names
> (`profile`, `projects`, `blog_posts`, …) and are mapped to snake_case physical
> tables (`project`, `blog_post`, `blog_category`, `blog_tag`, `blog_post_tag`,
> `project_image`, `contact_message`, `site_settings`, `experience`, `education`,
> `certificate`, `skill`).

#### `session`, `account`, `verification` — better-auth managed

| Model | Key columns | Notes |
| --- | --- | --- |
| `session` | `token` (unique), `expiresAt`, `userId`, `ipAddress`, `userAgent` | Server-side sessions → immediate revocation on sign-out |
| `account` | `accountId`, `providerId`, `userId`, `password` | `providerId = "credential"` for email/password sign-in |
| `verification` | `identifier`, `value`, `expiresAt` | Email verification tokens |

#### `profile` — single-row personal data

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK, fixed singleton id `default` |
| `fullName` | `text` | |
| `title` | `text` | e.g. "Software Developer" |
| `avatarUrl` | `text?` | |
| `resumeUrl` | `text?` | CV download link |
| `shortBio` | `text` | Hero paragraph |
| `bio` | `text` | Long-form About content (Markdown) |
| `email` | `text?` | |
| `phone` | `text?` | |
| `location` | `text?` | |
| `availableForWork` | `boolean` | Drives the "Open to work" badge |
| `githubUrl` / `linkedinUrl` / `twitterUrl` / `websiteUrl` | `text?` | |
| `journey` | `text` | Learning journey narrative |
| `interests` | `text[]` | Technology interests |
| `yearsOfExperience` | `int` | Derived display value |
| `createdAt` / `updatedAt` | `timestamptz` | |

#### `projects`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `slug` | `text` | **unique**, indexed — used for routing |
| `title` | `text` | |
| `summary` | `text` | Card description |
| `description` | `text` | Full Markdown description |
| `problem` | `text?` | "Problem" section of the detail page |
| `solution` | `text?` | "Solution" section |
| `features` | `text[]` | Feature bullet list |
| `thumbnailUrl` | `text?` | |
| `githubUrl` / `liveUrl` | `text?` | |
| `isFeatured` | `boolean` | **indexed** — drives the home page featured strip |
| `isPublished` | `boolean` | **indexed** |
| `order` | `int` | Manual ordering |
| `seoTitle` / `seoDescription` / `seoImageUrl` | `text?` | Per-project SEO overrides |
| `viewCount` | `int` | Default 0 |
| `createdAt` / `updatedAt` | `timestamptz` | |

Indexes: `@@unique([slug])`, `@@index([isPublished, isFeatured])`, `@@index([order])`.

#### `project_images`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `projectId` | `text` | FK → `projects.id`, **cascade delete**, indexed |
| `url` | `text` | |
| `alt` | `text` | Accessibility — required |
| `caption` | `text?` | |
| `order` | `int` | Gallery ordering |
| `createdAt` / `updatedAt` | | |

#### `skills`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `name` | `text` | |
| `category` | `text` | `language` \| `framework` \| `database` \| `devops` \| `tool` \| `other` — **indexed** |
| `level` | `int` | 1–5 proficiency, clamped in Zod |
| `icon` | `text?` | Lucide icon name or image URL |
| `url` | `text?` | Official docs link |
| `yearsOfUse` | `int?` | |
| `order` | `int` | |
| `createdAt` / `updatedAt` | | |

#### `experiences` — employment

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `company` | `text` | |
| `position` | `text` | |
| `description` | `text` | Markdown |
| `location` | `text?` | |
| `employmentType` | `text?` | `full-time` / `part-time` / `contract` / `internship` |
| `startDate` / `endDate` | `date?` | `endDate = null` ⇒ current role |
| `isCurrent` | `boolean` | **indexed** |
| `order` | `int` | |
| `createdAt` / `updatedAt` | | |

#### `educations`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `institution` | `text` | |
| `degree` | `text` | |
| `fieldOfStudy` | `text?` | |
| `description` | `text?` | |
| `startDate` / `endDate` | `date?` | |
| `grade` | `text?` | |
| `url` | `text?` | |
| `order` | `int` | |
| `createdAt` / `updatedAt` | | |

#### `certificates`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `name` | `text` | |
| `issuer` | `text` | |
| `issueDate` | `date?` | |
| `expiryDate` | `date?` | |
| `credentialId` | `text?` | |
| `credentialUrl` | `text?` | Verify link |
| `imageUrl` | `text?` | |
| `order` | `int` | |
| `createdAt` / `updatedAt` | | |

#### `blog_posts`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `slug` | `text` | **unique**, indexed |
| `title` | `text` | |
| `excerpt` | `text` | List view summary |
| `content` | `text` | Markdown source (rendered + sanitised server-side) |
| `coverImageUrl` | `text?` | |
| `status` | `text` | `draft` \| `published` — **indexed** |
| `publishedAt` | `date?` | **indexed** — drives ordering |
| `readingTimeMinutes` | `int` | Computed on save |
| `viewCount` | `int` | Default 0 |
| `isFeatured` | `boolean` | **indexed** |
| `seoTitle` / `seoDescription` / `seoImageUrl` | `text?` | |
| `categoryId` | `text?` | FK → `blog_categories.id`, indexed |
| `createdAt` / `updatedAt` | `timestamptz` | |

Indexes: `@@unique([slug])`, `@@index([status, publishedAt])`, `@@index([categoryId])`.

#### `blog_categories`

`id`, `name` (**unique**), `slug` (**unique**), `description?`, `order`, timestamps.

#### `blog_tags`

`id`, `name` (**unique**), `slug` (**unique**), timestamps.

#### `blog_post_tags` (explicit join — carries order + allows future metadata)

`postId` (FK, cascade), `tagId` (FK, cascade), **composite PK** `@@id([postId, tagId])`,
`@@index([tagId])`.

#### `contact_messages`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `text` (uuid) | PK |
| `name` | `text` | |
| `email` | `text` | |
| `subject` | `text?` | |
| `message` | `text` | |
| `isRead` | `boolean` | **indexed** — default `false` |
| `isSpam` | `boolean` | **indexed** — default `false` |
| `ipHash` | `text?` | Hashed IP, never raw (privacy) |
| `userAgent` | `text?` | Truncated |
| `createdAt` | `timestamptz` | **indexed** |

#### `site_settings` — single-row global configuration

`id` (fixed singleton), `siteName`, `siteUrl`, `siteDescription`, `defaultOgImageUrl`,
`defaultTheme` (`dark` \| `light` \| `system`), `accentColor`, `email`, `phone`,
`githubUrl`, `linkedinUrl`, `twitterUrl`, `analyticsId?`, `contactToEmail?`,
`allowContactForm` (boolean), `showCookieBanner` (boolean), `updatedAt`.

### 5.3 Design decisions

- **Text UUID PKs** — portable across DBs, avoid sequence enumeration of internal IDs.
- **Explicit `text[]` arrays over JSON** for `features` and `interests` — Postgres-native,
  indexable, and type-safe; no JSON parsing in components.
- **Explicit join table for posts↔tags** rather than implicit m-n — allows adding
  `order`/metadata later without a breaking migration.
- **`order` integer everywhere** — deterministic manual ordering is a hard requirement for
  a curated portfolio; timestamps are not sufficient.
- **`createdAt` + `updatedAt` on every content table** — required by the brief and needed
  for cache invalidation and the admin "recent activity" panel.
- **Slug uniqueness enforced at the DB level** — slug collisions are a correctness bug,
  not just an application concern.
- **No soft deletes in v1** — a portfolio has small datasets; hard delete + cascade keeps
  the model honest. (Reconsider only if the owner wants an undo/archive feature.)

---

## 6. Authentication & Authorization

### 6.1 Session model

- better-auth issues an **HTTP-only, `SameSite=Lax`, `Secure` (prod)** session cookie.
- Sessions are stored server-side in the `sessions` table → revocation is immediate
  (important for the admin panel).
- The `admin` plugin provides the `role` claim (`admin` / `user`).

### 6.2 Defence in depth — three independent gates

| Gate | Mechanism | Purpose |
| --- | --- | --- |
| **1. Edge gate** | `src/proxy.ts` — checks the session cookie's presence for `/admin/*` and `/api/admin/*`, redirects unauthenticated users to `/login` | Cheap rejection before any render work |
| **2. Layout gate** | `src/app/admin/layout.tsx` — `await auth.api.getSession({ headers })`; if no session or `role !== 'admin'` → `redirect('/login')` | The **authoritative** page-level gate |
| **3. Action gate** | Every Server Action begins with `await requireAdmin()` from `src/lib/auth-guards.ts`; throws/forbids otherwise | The **authoritative** write gate — a Server Action is a public HTTP endpoint and can be invoked directly, bypassing the layout |

> **Key principle:** never rely on a layout or middleware check to protect a mutation.
> Server Actions are reachable by URL; only the in-action check counts.

### 6.3 Route handlers

- `/api/auth/[...all]` — better-auth handler (sign-in, sign-out, session).
- `/api/files/[...path]` — serves `/public/uploads` after verifying the caller is an admin
  and the requested path resolves inside the uploads root (path-traversal safe).
- `/api/revalidate` — POST with a shared secret header; triggers on-demand revalidation.

### 6.4 Login page

`/login` (public, minimal, outside the `(site)` group so it has no Navbar). Rate-limited
(5 attempts / 15 min / IP). Failed attempts are logged without exposing which factor was
wrong.

---

## 7. Design System

### 7.1 Token strategy (Tailwind v4, CSS-first)

All tokens live in `src/app/globals.css` under `@theme`. No `tailwind.config.js`.

```css
@import "tailwindcss";

@theme {
  /* Neutral ramp — dark-mode first */
  --color-bg:            #08090c;
  --color-surface:       #0f1116;
  --color-surface-raised:#151821;
  --color-border:        #232733;
  --color-fg:            #e8eaf0;
  --color-fg-muted:      #9aa1b1;
  --color-fg-subtle:     #6b7280;

  /* Accent — single brand colour, overridable via site_settings */
  --color-accent:        #6366f1;
  --color-accent-hover:  #818cf8;
  --color-accent-soft:   #6366f133;

  /* Semantic */
  --color-success: #22c55e;
  --color-warning: #f59e0b;
  --color-danger:  #ef4444;

  /* Type scale */
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --radius-card:  1rem;
  --radius-pill:  9999px;

  --shadow-card:  0 1px 2px rgb(0 0 0 / 0.3), 0 8px 24px -12px rgb(0 0 0 / 0.5);
}

/* Light theme overrides */
:root[data-theme="light"] { /* …light values… */ }
```

The light theme is a token override on the same semantic names → **no `dark:` variant
explosion** in components. The accent colour is written into a CSS custom property at
runtime from `site_settings` (server-rendered inline style), so the admin can change the
brand colour without a rebuild.

### 7.2 Theme strategy (no flash)

1. `src/app/layout.tsx` injects a **blocking inline script** in `<head>` that reads
   `localStorage.theme` (falling back to `prefers-color-scheme`) and sets
   `document.documentElement.dataset.theme` **before first paint**. This is the standard,
   flash-free approach (`next-themes` was rejected to avoid an extra dependency for a
   ~15-line piece of logic we control fully).
2. CSS transitions are applied only *after* hydration (`.theme-ready` class) to avoid a
   colour-transition flash on first paint.
3. The theme toggle is a small client component that writes to `localStorage` and updates
   the DOM attribute, with an accessible `aria-label` and a sun/moon icon.

### 7.3 Typography

- **Inter** (variable) for UI/body — self-hosted via `next/font/google` (zero layout shift,
  no external request at runtime).
- **JetBrains Mono** for code blocks and the "developer" accents.
- Scale is fluid via `clamp()`; body text minimum 16px, line-height 1.7 for readability.

### 7.4 Motion

- `motion/react` for entrance animations (fade + 12px translate), staggered by index.
- `useReducedMotion()` is respected globally → all animation collapses to a plain fade.
- Animation budget: ≤ 300ms, ease-out, no scroll-jacking, no parallax on mobile.

### 7.5 Component inventory

| Primitive | Purpose |
| --- | --- |
| `Button` | variants: `primary` \| `secondary` \| `ghost` \| `danger`; sizes: `sm` \| `md` \| `lg`; supports `asChild` |
| `Card` | surface + border + hover elevation |
| `Badge` | tech tags, status pills, category labels |
| `Input` / `Textarea` / `Select` | form primitives with label + error slot + a11y wiring |
| `Dialog` | admin confirmations (delete) |
| `DropdownMenu` | admin row actions |
| `Tabs` | admin sub-navigation |
| `Table` | admin data tables (responsive → cards on mobile) |
| `Toast` | action feedback (success/error) |
| `Skeleton` | loading placeholders |
| `EmptyState` | "no data yet" with an optional CTA |
| `ErrorState` | error with a retry action |
| `Pagination` | blog + projects lists |

---

## 8. Data Flow — Worked Example (create a project)

1. **Admin** opens `/admin/projects/new` → client component `<ProjectForm>`.
2. On submit, the form validates against `projectSchema` (Zod, shared) → instant errors.
3. The form calls the Server Action `createProject(prevState, formData)`.
4. The action:
   1. `await requireAdmin()` → **throws** if not an admin.
   2. Parses `FormData` → `projectSchema.safeParse()` → returns field errors on failure.
   3. Validates/sanitises uploaded files (MIME + size + extension allowlist).
   4. `prisma.project.create({ data })`.
   5. `updateTag('projects')` → the public site updates immediately.
   6. `revalidatePath('/projects')`.
   7. Returns `ActionResult` → the toast fires, the form resets.
5. The public `/projects` page (cached) is invalidated and re-renders with the new entry.

---

## 9. Security Model

| Threat | Mitigation |
| --- | --- |
| SQL injection | Prisma parameterises all queries; no raw SQL in the codebase. |
| XSS (stored) | Blog Markdown is rendered server-side through `react-markdown` + **`rehype-sanitize`**. Project/skill descriptions are plain text or sanitised Markdown — never `dangerouslySetInnerHTML` with unsanitised input. |
| XSS (reflected) | React escapes by default; no `dangerouslySetInnerHTML` outside the sanitised Markdown renderer. |
| CSRF | better-auth uses `SameSite=Lax` cookies + origin checks; Server Actions carry a built-in Next.js action token. Admin forms are additionally origin-checked. |
| Broken access control | Three-layer auth (proxy / layout / action). **Every** mutation re-checks the role server-side. |
| Mass assignment | Explicit `pick` of allowed fields from `FormData`; never spread raw input into a Prisma `data` object. |
| Spam on the contact form | Honeypot field + minimum time-to-submit threshold + IP-hash rate limiting + link-count heuristic. |
| File upload abuse | MIME sniffing via magic bytes, size cap (5 MB), extension allowlist, randomised filenames, files stored outside the executable path and served through an authorised handler. |
| Secret leakage | All env access goes through `src/lib/env.ts` (Zod-validated, server-only). `src/lib/env.ts` is imported only from server code. The logger redacts known secret keys. `.env*` is gitignored; `.env.example` contains placeholders only. |
| Open redirect | The `next` parameter on `/login` is validated against an internal-path allowlist. |
| Header injection | No user input is written to a raw response header. |
| Dependency risk | `npm audit` in CI; Dependabot/Renovate for update PRs. |
| Rate limiting | Contact form + login are rate-limited; the limiter is DB-backed (survives restarts) with an in-memory fast path. |
| Error leakage | `error.tsx` / `global-error.tsx` show a generic message in production; details are logged server-side only. |

---

## 10. SEO, Performance & Accessibility

### 10.1 Metadata

- Root `metadata` with `metadataBase`, title template (`%s | <Name>`), description, OG/Twitter
  cards, icons, manifest.
- Every page exports its own `generateMetadata()`.
- `generateStaticParams()` for `/blog/[slug]` and `/projects/[slug]`.
- Canonical URLs on every page; `alternates.canonical` set explicitly.

### 10.2 Structured data (JSON-LD)

| Page | Schema |
| --- | --- |
| Home | `Person` (+ `WebSite`, `ProfilePage`) |
| About | `Person` with `knowsAbout` / `alumniOf` |
| Blog post | `BlogPosting` (+ `BreadcrumbList`) |
| Project | `CreativeWork` (+ `BreadcrumbList`) |
| Site-wide | `BreadcrumbList` on sub-pages, `Organization` for the site footer |

Rendered with `<script type="application/ld+json">` and serialised via a safe JSON replacer
(`<` → `\u003c`) to prevent script-closing injection.

### 10.3 Crawler endpoints

- `src/app/sitemap.ts` → dynamic sitemap (posts, projects, static pages), excluding
  `/admin`, drafts, and `noindex` posts.
- `src/app/robots.ts` → allows public paths, disallows `/admin`, `/api`, `/login`.
- `src/app/manifest.ts` → PWA manifest.
- `src/app/opengraph-image.tsx` → dynamic OG image via `ImageResponse`.

### 10.4 Performance budget

| Metric | Target |
| --- | --- |
| LCP | < 2.5 s (p75, mobile) |
| INP | < 200 ms |
| CLS | < 0.1 |
| Initial JS (public home) | < 120 kB gzip |
| Lighthouse (Performance) | ≥ 90 |

Techniques: Server Components by default, `next/image` with `sizes`, `priority` on the hero
image only, `loading="lazy"` elsewhere, `next/font` self-hosting, dynamic imports for
heavy admin-only widgets (chart library, editor), no third-party scripts on public pages.

### 10.5 Accessibility (WCAG 2.1 AA)

- Semantic landmarks (`header`/`nav`/`main`/`footer`), one `h1` per page, ordered headings.
- Visible focus rings (`focus-visible`), full keyboard navigation, skip-to-content link.
- Colour contrast ≥ 4.5:1 for text, ≥ 3:1 for UI borders, in **both** themes.
- All images have meaningful `alt`; decorative images use `alt=""`.
- Forms have real `<label>`s, `aria-describedby` for errors, `aria-invalid`, and
  error text that is announced (`role="alert"`).
- `prefers-reduced-motion` respected.

---

## 11. Analytics

No third-party analytics SDK in v1 (privacy + performance). Instead:

- `viewCount` counters on `projects` and `blog_posts`, incremented server-side by a
  Server Action with a per-IP/day hash to prevent trivial inflation.
- The admin dashboard shows a simple 30-day sparkline (Recharts, dynamically imported —
  admin-only bundle).

A third-party analytics tool can be added later via `site_settings.analyticsId` + a
single lazy-loaded script in the root layout, gated by the setting.

---

## 12. Caching & Revalidation Strategy

| Data | Cache tag | Invalidation trigger |
| --- | --- | --- |
| Profile | `profile` | Profile/Settings admin update |
| Projects | `projects` | Project create/update/delete/publish |
| Blog posts | `blog` | Post create/update/delete/publish |
| Experience / skills | `experience`, `skills` | Corresponding admin mutations |
| Site settings | `settings` | Settings update |
| Sitemap | `sitemap` | Any of the above |

- Server Actions use **`updateTag()`** (read-your-writes) so the admin sees changes
  immediately without a refresh.
- `revalidatePath()` is called for the specific route after a mutation.
- Next 16's `revalidateTag(tag)` requires a `cacheLife` profile → we use `'max'`
  (stale-while-revalidate) everywhere.

---

## 13. Testing Strategy

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit | Vitest | Zod schemas, slug/date/reading-time utils, DTO mappers, rate limiter |
| Component | Vitest + Testing Library | `Button`, `Card`, form validation feedback, `EmptyState` |
| Integration | Vitest (mocked Prisma) | Server Actions: validation, authorisation, happy paths |
| E2E | Playwright | Public routes render, `/admin` redirects to `/login`, login → dashboard, create/edit/delete a project |
| Static | `tsc --noEmit`, `eslint .`, `next build` | CI gate on every push |

Test data is generated with explicit placeholders — **no fabricated personal history**.

---

## 14. Deployment Architecture

```mermaid
graph LR
    User["Visitor"] -->|HTTPS| Nginx["Nginx<br/>(TLS, HTTP/2, gzip, static cache)"]
    Nginx -->|proxy_pass :3000| Node["Next.js 16 standalone<br/>(systemd / pm2)"]
    Node -->|5432 TLS| PG[("PostgreSQL 16<br/>(same VPS or managed)")]
    Node -->|587/465| SMTP["SMTP Provider"]
    Cron["systemd timer / cron"] -->|pg_dump| S3["Off-site backup<br/>(S3 / Backblaze)"]
```

- `next build` with `output: 'standalone'` → a minimal server bundle; `node .next/standalone/server.js`.
- `systemd` unit with `EnvironmentFile=/etc/portfolio.env` (0600, root-owned).
- Nginx: TLS via Certbot, HTTP→HTTPS redirect, `proxy_cache` for `/_next/static`, gzip/brotli,
  security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`,
  `Content-Security-Policy`).
- PostgreSQL: local instance with `pg_dump` cron → encrypted off-site copy.
- Full runbook: [`docs/DEPLOYMENT.md`](./DEPLOYMENT.md).

---

## 15. Environment Variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `DIRECT_DATABASE_URL` | ➖ | Separate migration connection (optional) |
| `SHADOW_DATABASE_URL` | ➖ | Prisma migrate dev shadow DB (optional; required if using `migrate dev` against a shared DB) |
| `BETTER_AUTH_SECRET` | ✅ | ≥ 32 chars; signs sessions |
| `BETTER_AUTH_URL` | ✅ | Canonical app URL (`https://domain`) |
| `NEXT_PUBLIC_SITE_URL` | ✅ | Public URL for metadata/sitemap |
| `REVALIDATE_SECRET` | ✅ | Shared secret for `/api/revalidate` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASSWORD` | ➖ | Contact-form email delivery |
| `CONTACT_TO_EMAIL` | ➖ | Where contact messages are delivered |
| `RESEND_API_KEY` | ➖ | Alternative mail provider (alternative to SMTP, not both) |
| `UPLOAD_DIR` | ➖ | Defaults to `./public/uploads` |
| `MAX_UPLOAD_MB` | ➖ | Defaults to `5` |
| `LOG_LEVEL` | ➖ | `debug` \| `info` \| `warn` \| `error` — defaults to `info` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | ➖ | Used only by the seed script |

Validation happens in `src/lib/env.ts` via Zod at startup; the app fails fast with a clear
message if a required variable is missing. `.env.example` contains placeholders only.

---

## 16. Key Architectural Decisions (ADR summary)

| # | Decision | Rationale | Alternatives rejected |
| --- | --- | --- | --- |
| 1 | Next.js 16 App Router + Server Components first | Minimal client JS, best Core Web Vitals, built-in API surface | SPA (MUI/AntD) — worse SEO & bundle; Pages Router — legacy |
| 2 | Tailwind v4 (CSS-first tokens) | Semantic tokens enable a two-theme system without `dark:` duplication | CSS Modules / styled-components — more boilerplate, no design-token story |
| 3 | Prisma 7 + `@prisma/adapter-pg` | Type-safe queries, migrations, no SQL injection risk; v7 is the current major | Drizzle (lighter, but the brief specifies Prisma); raw SQL — unsafe |
| 4 | better-auth | Stable, supports Next 16 + Prisma 7, has a built-in admin role | Auth.js v5 (beta), NextAuth v4 (legacy), Clerk (SaaS lock-in) |
| 5 | Server Actions for all writes | Co-located, typed end-to-end, automatic CSRF protection, no REST boilerplate | Route Handlers for mutations — more boilerplate, weaker type linkage |
| 6 | Route groups `(site)` / `admin` | Two layouts, no URL pollution, clean separation | Separate apps — duplicate deployment & auth config |
| 7 | Route-group `proxy.ts` + layout + action auth triple-gate | Server Actions are publicly reachable; only the in-action check is authoritative | Middleware-only — insufficient |
| 8 | Explicit `order` int columns | Curated portfolios need deterministic ordering | Timestamps only — not controllable by the owner |
| 9 | `text[]` over JSON columns | Postgres-native, indexable, type-safe | `Json` — weaker typing, awkward querying |
| 10 | Sanitised server-side Markdown | Blog content is user-authored; XSS must be impossible | MDX (arbitrary code execution) — unsafe for admin-authored content |
| 11 | `motion` (successor of framer-motion) | Same API family as requested, actively maintained, smaller bundle | `framer-motion` — now a legacy alias |
| 12 | Custom theme script (no `next-themes`) | ~15 lines, full control, zero dependency, no flash | `next-themes` — adds a dependency for solved-in-house logic |
| 13 | DB-backed view counters instead of an analytics SDK | Privacy-friendly, no third-party script, no vendor lock-in | Google Analytics — privacy + performance cost |
| 14 | `output: 'standalone'` + systemd | Predictable, low-memory, easy to roll back | Docker Compose — extra orchestration for a single-service app |
| 15 | Route Handlers only for auth/files/revalidate | The few endpoints that genuinely need HTTP semantics | Handlers for everything — unnecessary boilerplate |

---

## 17. Known Risks & Constraints

| # | Risk / Constraint | Impact | Mitigation |
| --- | --- | --- | --- |
| 1 | **No Docker and no local PostgreSQL on the dev machine** | The project cannot be run end-to-end locally without a database | Use a free hosted Postgres (Neon / Supabase) for development, or install PostgreSQL 16 locally. Documented in the dev plan; the schema is validated with `prisma validate` against a temporary database. |
| 2 | Prisma 7 is a recent major with breaking changes | Misconfiguration causes runtime failures | All v7 breaking changes are documented in §2.6 and encoded in `prisma.config.ts` + `src/lib/db.ts`. `prisma validate` runs in CI. |
| 3 | Next 16 `proxy.ts` is newer than the familiar `middleware.ts` | Team unfamiliarity | Documented in §2.7; the proxy is a thin, conventional check. |
| 4 | better-auth requires specific Prisma model names/shape | Adapter errors at runtime | Use better-auth's own Prisma schema generator (`@better-auth/cli generate`) to produce the auth models, then extend with our own fields. |
| 5 | Contact-form email requires an SMTP provider | The form cannot deliver without credentials | SMTP is optional at build time; the form stores the message in the DB first and delivers asynchronously, so the feature degrades gracefully and the admin still sees messages in the dashboard. |
| 6 | Admin-uploaded files need storage | Single-VPS storage limits disk | Files are served through an authorised handler; the storage layer is an abstraction (`src/lib/upload.ts`) so it can be swapped for S3 later without touching callers. |
| 7 | Single-admin model | No team collaboration | Explicitly out of scope for v1; the `role` column leaves room for an `editor` role later. |

---

## 18. Definition of Done (per phase)

- [ ] `tsc --noEmit` passes with **zero** errors, `strict: true`, **no `any`**.
- [ ] `eslint .` passes with zero errors (warnings tolerated at zero).
- [ ] `next build` succeeds with no errors and no unexpected warnings.
- [ ] Every page has a loading state, an empty state, and an error state.
- [ ] No hardcoded business content in any component.
- [ ] No dead links (verified by an E2E link-crawl).
- [ ] Zero console errors/warnings in the browser on public pages.
- [ ] Lighthouse Performance / Accessibility / SEO ≥ 90 on the home page.
- [ ] Unauthenticated access to every `/admin` route and every mutation is refused.
- [ ] `npm audit --audit-level=high` reports no known vulnerabilities.
- [ ] `sitemap.xml` and `robots.txt` are valid and exclude `/admin`.
