# Deployment runbook — Portfolio → `vanhiendev.ap.vn`

> **Status:** deployed and verified (2026-12-02).
> The commands below reproduce the deployment from scratch on a fresh VPS.

### What changed in the 2026-12-02 re-deploy

| Change | Why |
| --- | --- |
| `rm -rf .next/cache` before `next build` | `unstable_cache` persists to disk. Without clearing it, the build reuses the data cached by the *previous* build — the profile edited in the admin panel would still be baked with the old values. |
| `location ^~ /uploads/` in the nginx vhost | Next.js snapshots `public/` **when the server boots**. A file written to `public/uploads/` afterwards is *not* served by the app — it 404s until the process restarts. nginx serves the directory straight from disk, so an upload is available immediately. |
| `UploadAwareImage` (`src/components/shared/upload-aware-image.tsx`) | The Image Optimization API fetches the source **from the app itself**, not through nginx — so an uploaded image 404'd inside the optimizer even though nginx served it. The wrapper sets `unoptimized` for `/uploads/**` and keeps the optimizer for bundled and remote images. |
| `.next/standalone/public/uploads` is a **symlink** to `public/uploads` | `next build` wipes `.next/`, so uploads stored inside the standalone bundle would be destroyed on every redeploy. The symlink points at the source directory, which lives outside the build output. |

---

## 1. Target server

| Item | Value |
| --- | --- |
| Host | `125.212.251.93` |
| OS | Debian GNU/Linux 10 (buster), kernel 4.19 |
| CPU / RAM | 2 vCPU / 2 GB RAM (+ 4 GB swap) |
| Disk | 40 GB, ~26 GB free at deploy time |
| Node | v24.22.3 (installed via nvm at `/root/.nvm/versions/node/v24.22.3`) |
| Docker | 26.1.4 + Compose v2.27.1 |
| Nginx | 1.14.2 (host-level, shared with other apps) |

> **Debian 10 ships glibc 2.28.** Next.js 16's Turbopack native binding
> requires glibc ≥ 2.29, so the production build **must** use
> `next build --webpack`. `sharp` works fine (its prebuilt binary targets
> glibc 2.17).

---

## 2. Layout on the server

| Path | Purpose |
| --- | --- |
| `/opt/portfolio` | Application source, `node_modules`, `.next` |
| `/opt/portfolio/.env` | Production environment (mode `600`) |
| `/opt/portfolio/.next/standalone` | The running standalone bundle |
| `/opt/portfolio/docker-compose.yml` | The Postgres service definition |
| `/etc/systemd/system/portfolio.service` | systemd unit for the app |
| `/etc/nginx/sites-enabled/vanhiendev.ap.vn` | The nginx vhost |
| `/etc/ssl/vanhiendev.ap.vn/` | The TLS certificate and key |
| `/var/log/portfolio.log` | Application stdout |
| `/var/log/portfolio-error.log` | Application stderr |
| `/var/log/nginx/portfolio-access.log` | Access log |

---

## 3. Architecture

```
Internet
   │
   ▼
nginx :443  ──►  127.0.0.1:3001  (portfolio.service → Next.js standalone)
   │
   ▼
postgres:16-alpine  (container `portfolio_postgres`, published on 127.0.0.1:5433)
```

The app binds to **loopback only** — the public entry point is nginx, which
terminates TLS and adds the HSTS / X-Frame-Options / Referrer-Policy headers.

---

## 4. Deployment steps

### 4.1 Prepare the host

```bash
# The app user is not used for running the service (systemd runs it as root
# because the node binary lives under /root/.nvm), but the account exists so
# a future non-root setup is possible.
id portfolio 2>/dev/null || useradd -m -s /bin/bash portfolio
```

### 4.2 Upload the source

```bash
# On the local machine (Windows):
tar -czf portfolio.tar.gz \
  --exclude=node_modules --exclude=.next --exclude=.git \
  --exclude=.pglite --exclude=.env.local --exclude=.env \
  --exclude=coverage --exclude=playwright-report .

scp -O portfolio.tar.gz root@125.212.251.93:/tmp/portfolio.tar.gz
```

> **`scp -O` is required.** OpenSSH 9+ defaults to the SFTP protocol, and this
> server's `sshd` closes the SFTP subsystem. The `-O` flag forces the legacy
> SCP protocol.

```bash
# On the server:
mkdir -p /opt/portfolio
tar -xzf /tmp/portfolio.tar.gz -C /opt/portfolio
```

### 4.3 Environment file

`/opt/portfolio/.env` (mode `600`):

```bash
NODE_ENV=production
DATABASE_URL="postgresql://portfolio:<random-hex>@127.0.0.1:5433/portfolio?schema=public"
DATABASE_SSL="disable"
BETTER_AUTH_SECRET="<openssl rand -base64 48>"
BETTER_AUTH_URL="https://vanhiendev.ap.vn"
NEXT_PUBLIC_SITE_URL="https://vanhiendev.ap.vn"
REVALIDATE_SECRET="<openssl rand -hex 32>"
UPLOAD_DIR="/opt/portfolio/public/uploads"
MAX_UPLOAD_MB="5"
LOG_LEVEL="info"
SEED_ADMIN_EMAIL="admin@vanhiendev.ap.vn"
SEED_ADMIN_PASSWORD="<change this>"
```

`DATABASE_SSL=disable` is correct here: the database only listens on
loopback, inside the same Docker bridge network.

### 4.4 Postgres

`/opt/portfolio/docker-compose.yml`:

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: portfolio_postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: portfolio
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: portfolio
    ports:
      - "127.0.0.1:5433:5432"
    volumes:
      - portfolio_pgdata:/var/lib/postgresql/data
    command:
      - postgres
      - -c
      - max_connections=60
      - -c
      - shared_buffers=96MB
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U portfolio -d portfolio"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  portfolio_pgdata:
```

The memory settings are deliberately conservative — the box runs the
Attendance stack (MySQL, Redis, an AI service) alongside this app.

```bash
cd /opt/portfolio
export DB_PASSWORD="<the same password as in .env>"
docker compose up -d postgres
npx prisma migrate deploy
npx prisma generate
```

### 4.5 Install & build

```bash
cd /opt/portfolio
export NODE_OPTIONS="--max-old-space-size=1536"
export NEXT_TELEMETRY_DISABLED=1

npm ci --include=dev --no-audit --no-fund
npx next build --webpack          # NOT the default Turbopack build
npx tsx scripts/copy-standalone-assets.ts
```

> **The asset copy is not optional.** The standalone bundle ships without
> `.next/static` and `public/`; without that step the site renders HTML but
> loads no JavaScript — no theme toggle, no language switcher, and no Server
> Actions.

### 4.6 Seed

```bash
cd /opt/portfolio
npx tsx prisma/seed.ts
```

Creates the admin account, the placeholder profile, three sample projects,
three blog posts and ten skills.

### 4.7 systemd unit

`/etc/systemd/system/portfolio.service`:

```ini
[Unit]
Description=Portfolio (Next.js standalone)
After=network.target docker.service
Requires=docker.service

[Service]
Type=simple
User=root
WorkingDirectory=/opt/portfolio/.next/standalone
EnvironmentFile=/opt/portfolio/.env
Environment=PORT=3001
Environment=HOSTNAME=127.0.0.1
Environment=NODE_ENV=production
Environment=PATH=/root/.nvm/versions/node/v24.22.3/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
ExecStart=/root/.nvm/versions/node/v24.22.3/bin/node /opt/portfolio/.next/standalone/server.js
Restart=always
RestartSec=5
StandardOutput=append:/var/log/portfolio.log
StandardError=append:/var/log/portfolio-error.log

[Install]
WantedBy=multi-user.target
```

> **The `PATH` and the absolute `node` path are mandatory.** Node is installed
> via nvm under `/root/.nvm`, which is not on systemd's default `PATH` — a
> bare `ExecStart=node …` fails with `status=203/EXEC`.

```bash
systemctl daemon-reload
systemctl enable --now portfolio
```

### 4.8 nginx vhost

`/etc/nginx/sites-enabled/vanhiendev.ap.vn`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name vanhiendev.ap.vn;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/certbot;
        default_type "text/plain";
        allow all;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name vanhiendev.ap.vn;

    ssl_certificate     /etc/ssl/vanhiendev.ap.vn/fullchain.pem;
    ssl_certificate_key /etc/ssl/vanhiendev.ap.vn/privkey.pem;

    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers off;
    ssl_ciphers "ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-SHA384:ECDHE-RSA-AES256-SHA384";
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(self), camera=(self), microphone=()" always;

    client_max_body_size 12M;
    client_body_timeout 60s;

    access_log /var/log/nginx/portfolio-access.log combined;
    error_log  /var/log/nginx/portfolio-error.log warn;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
        proxy_send_timeout 60s;
    }
}
```

> **Do not `include /etc/letsencrypt/options-ssl-nginx.conf`.** That file sets
> `ssl_protocols TLSv1 TLSv1.1` (both deprecated) and would duplicate
> directives, which nginx 1.14 rejects with `is duplicate`.

### 4.9 TLS certificate

Let's Encrypt's `ap.vn` rate limit (50 certificates per registered domain per
week) was already exhausted, so the certificate was issued through
**acme.sh with ZeroSSL** — the same CA the `attendance` subdomain already uses.

```bash
/root/.acme.sh/acme.sh --set-default-ca --server zerossl
/root/.acme.sh/acme.sh --issue --server zerossl -d vanhiendev.ap.vn \
  -w /var/www/certbot --keylength ec-256

mkdir -p /etc/ssl/vanhiendev.ap.vn
/root/.acme.sh/acme.sh --install-cert -d vanhiendev.ap.vn --ecc \
  --key-file /etc/ssl/vanhiendev.ap.vn/privkey.pem \
  --fullchain-file /etc/ssl/vanhiendev.ap.vn/fullchain.pem \
  --reloadcmd "systemctl reload nginx"
```

Renewal is scheduled twice a day:

```
17 3 * * * /root/.acme.sh/acme.sh --cron --home /root/.acme.sh > /dev/null 2>&1
```

---

## 5. Verified at deploy time

| Check | Result |
| --- | --- |
| `https://vanhiendev.ap.vn/en` | 200 |
| `https://vanhiendev.ap.vn/vi` | 200 (full Vietnamese UI) |
| `https://vanhiendev.ap.vn/en/{projects,blog,contact}` | 200 |
| `http://vanhiendev.ap.vn/` | 301 → HTTPS |
| `https://vanhiendev.ap.vn/login` | 200 |
| `https://vanhiendev.ap.vn/admin` (signed in) | 200 |
| `POST /api/auth/sign-in/email` | 200, `role: admin` |
| Creating a project through the admin UI | worked (Server Action over nginx) |
| Contact form submission | "Message sent", row landed in `contact_message` |
| `/sitemap.xml`, `/robots.txt` | 200 |
| HSTS header | present |
| `/admin/account` — password change | changed the password; the old sessions were revoked |
| `POST /api/auth/sign-in/email` with the new password | 200, `role: admin` |
| Theme kept across a language switch | light stayed light (`/en` → `/vi` → `/en`) |
| `insertBefore` crash after a simulated DOM mutation | no error; the React tree reconciled |
| Avatar upload through the admin UI | 200; the file landed in `public/uploads` and is served immediately |
| The uploaded avatar in the hero | rendered with a direct `/uploads/…` `src` (no optimizer) |
| A non-image file in the upload folder | 404 (blocked at the nginx layer) |
| An SVG upload | 404 (SVG is not an allowed extension) |

---

## 6. Operational notes

### The browser's built-in translator breaks React hydration

Microsoft Edge ships a *built-in* translator (the `LanguageDetector` API).
When it decides to translate a page it rewrites the document's text nodes
behind React's back. React 19 keeps a pointer to the node that should come
*before* the node it wants to insert; once the translator replaces that
node the pointer dangles and the next render throws:

```
NotFoundError: Failed to execute 'insertBefore' on 'Node':
The node before which the new node is to be inserted is not a child of this node.
```

In the admin dashboard the crash surfaced through the error boundary as
"Something went wrong" — the whole panel went blank.

Three defences are in place:

| Defence | Where | Effect |
| --- | --- | --- |
| `translate="no"` + `<meta name="google" content="notranslate">` | `src/app/admin/layout.tsx`, `src/app/login/layout.tsx` | The browser does not translate the admin area at all. |
| `domGuardScript` | `src/lib/dom-guard-script.ts` | `Node.insertBefore` is patched to *append* instead of throwing when the reference node has vanished. Every other error is re-thrown unchanged. |
| Explicit `<span>` wrappers | `src/app/admin/page.tsx`, `src/components/experience/experience-timeline.tsx`, … | Raw text nodes that sat next to an element are wrapped, so a mutation cannot detach React's anchor. |

The public site keeps the translator enabled — it is genuinely bilingual.
It relies on the DOM guard alone.

### The theme survives a language switch

The root layout remounts when the locale segment changes, which re-runs the
blocking theme bootstrap script in `<head>`. If that script applied the
*system* default on every mount, the interface would snap back to dark each
time the visitor switched language.

The script is therefore **idempotent** — it only applies a theme when the
document does not have one yet — and it reads the preference from
`localStorage` first, falling back to the `theme` cookie (which survives a
full navigation and works in private browsing, where `localStorage` may
throw). `ThemeProvider` re-asserts the stored preference after hydration and
reads the applied theme straight from the DOM through `useSyncExternalStore`,
so React never disagrees with the document.

### The admin cookie name changes with the protocol

better-auth prefixes its session cookie with `__Secure-` when the app is
served over HTTPS. `src/proxy.ts` therefore checks **both**
`better-auth.session_token` and `__Secure-better-auth.session_token` —
otherwise the edge gate would bounce every admin request on a production
deployment.

### Coexisting with the other apps on this box
| Domain | Application |
| --- | --- |
| `vanhiendev.ap.vn` | **Portfolio** (this app) |
| `attendance.vanhiendev.ap.vn` | Smart Attendance (Docker stack) |
| `sunbotai.io.vn` | sunbot (pm2, port 3000) |

`hientv-hub` (pm2, port 8787) and its temporary
`125-212-251-93.sslip.io` vhost were removed to free the domain.

### Memory budget

The box has 2 GB of RAM and already runs MySQL, Redis and a 1.5 GB AI image.
After this deployment roughly **1.1 GB** is available. If the Attendance
stack is scaled up, lower `shared_buffers` in the compose file or move
Postgres to a managed instance.

---

## 7. Updating the deployment

```bash
# 1. Upload the new source
scp -O portfolio.tar.gz root@125.212.251.93:/tmp/portfolio.tar.gz

# 2. On the server
cd /opt/portfolio
tar -xzf /tmp/portfolio.tar.gz -C /opt/portfolio
export NODE_OPTIONS="--max-old-space-size=1536"
npm ci --include=dev --no-audit --no-fund
npx prisma generate
rm -rf .next/cache          # ← required, see the table above
npx next build --webpack
npx tsx scripts/copy-standalone-assets.ts
systemctl restart portfolio
```

`npm run db:deploy` must be run when the schema changes.

> `deploy.sh` in the repository root performs exactly these steps. Upload it
> with `scp -O` and run it with `bash deploy.sh` — remember to strip the
> Windows line endings first (`sed -i 's/\r$//' deploy.sh`) or the script
> fails with `set: pipefail: invalid option name`.

### Serving uploaded images

Uploaded files live in `/opt/portfolio/public/uploads` and are served by nginx
directly from that directory:

```nginx
location ^~ /uploads/ {
    alias /opt/portfolio/public/uploads/;
    autoindex off;
    add_header Cache-Control "public, max-age=31536000, immutable" always;

    if ($uri !~* \.(png|jpe?g|webp|gif|avif)$) {
        return 404;
    }

    try_files $uri =404;
}
```

Only image extensions are served — the upload endpoint already rejects every
other MIME type, but the directory is writable by other processes too, so the
check is repeated at the web-server level. SVG is deliberately **not** allowed:
an SVG can carry a `<script>` element.

---

## 8. Backups

```bash
# Database dump
docker exec portfolio_postgres pg_dump -U portfolio portfolio \
  | gzip > /root/backups/portfolio-$(date +%F).sql.gz

# Restore
gunzip -c /root/backups/portfolio-2026-12-02.sql.gz \
  | docker exec -i portfolio_postgres psql -U portfolio portfolio
```

The `portfolio_pgdata` Docker volume holds the live data. Add a daily cron
entry once the backup location is confirmed.
