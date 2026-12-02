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

import { cpSync, existsSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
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

  /*
   * KEEP THE UPLOADS OUTSIDE THE BUILD OUTPUT
   * ----------------------------------------
   * `next build` wipes `.next/`, so anything stored inside the standalone
   * bundle is destroyed on every redeploy — that would delete every avatar
   * the owner has uploaded.
   *
   * The upload directory therefore stays in the project root (`public/uploads`)
   * and the standalone bundle gets a *symlink* to it. The link is relative, so
   * the bundle stays relocatable:
   *
   *   .next/standalone/public/uploads → ../../../public/uploads
   *
   * From `<root>/.next/standalone/public/`, three levels up is `<root>`.
   *
   * When symlinks are unavailable (Windows without developer mode), the
   * directory is copied instead — the uploads then survive until the next
   * build, which is still better than losing them silently.
   */
  const uploadsSource = resolve(publicSource, "uploads");
  const uploadsTarget = resolve(publicTarget, "uploads");

  if (existsSync(uploadsSource)) {
    // The target must NOT exist — `symlinkSync` fails with EEXIST otherwise.
    rmSync(uploadsTarget, { recursive: true, force: true });

    try {
      symlinkSync("../../../public/uploads", uploadsTarget, "dir");
      console.info("✓ linked .next/standalone/public/uploads → public/uploads");
    } catch {
      mkdirSync(uploadsTarget, { recursive: true });
      cpSync(uploadsSource, uploadsTarget, { recursive: true });
      console.warn(
        "⚠ could not symlink the upload directory — copied it instead. " +
          "Uploaded files will be lost on the next redeploy.",
      );
    }
  }
}
