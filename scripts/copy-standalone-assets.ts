/**
 * Copy the static assets and the `public` folder into the standalone bundle.
 *
 * WHY THIS IS NEEDED
 * ------------------
 * With `output: "standalone"`, Next.js emits a minimal server bundle in
 * `.next/standalone` — but it deliberately does **not** copy:
 *
 *   - `.next/static`  → the client-side JavaScript and CSS bundles
 *   - `public/`       → files served verbatim (uploads, favicons, …)
 *
 * Without this step the deployed site renders server HTML but no JavaScript
 * at all: no theme toggle, no language switcher, and — most importantly —
 * **no React server actions**, so the contact form silently does nothing.
 *
 * This runs automatically after `npm run build`.
 */

import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const standaloneDir = resolve(root, ".next/standalone");

if (!existsSync(standaloneDir)) {
  console.warn("→ .next/standalone not found; skipping the standalone asset copy.");
  process.exit(0);
}

const staticSource = resolve(root, ".next/static");
const staticTarget = resolve(standaloneDir, ".next/static");

if (existsSync(staticSource)) {
  mkdirSync(resolve(standaloneDir, ".next"), { recursive: true });
  cpSync(staticSource, staticTarget, { recursive: true });
  console.info("✓ copied .next/static → .next/standalone/.next/static");
}

const publicSource = resolve(root, "public");

if (existsSync(publicSource)) {
  const publicTarget = resolve(standaloneDir, "public");
  cpSync(publicSource, publicTarget, { recursive: true });
  console.info("✓ copied public → .next/standalone/public");
}
