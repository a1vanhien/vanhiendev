/**
 * Local production smoke test.
 *
 * Runs the *built* standalone server with the environment loaded from
 * `.env.local`, so the deployment path can be verified on this machine
 * exactly as it would behave on a VPS, where the variables come from the
 * process manager or the hosting platform.
 *
 * Usage:
 *   npm run preview
 */

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { loadEnvironment } from "./load-env";

loadEnvironment();

const port = process.env.PORT ?? "3100";
const host = process.env.HOST ?? "127.0.0.1";

const serverEntry = resolve(process.cwd(), ".next/standalone/server.js");

if (!existsSync(serverEntry)) {
  console.error("✗ .next/standalone/server.js not found — run `npm run build` first.");
  process.exit(1);
}

const child = spawn(process.execPath, [serverEntry], {
  stdio: "inherit",
  env: {
    ...process.env,
    PORT: port,
    HOSTNAME: host,
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
