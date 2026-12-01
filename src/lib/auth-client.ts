"use client";

import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

/**
 * The browser-side auth client.
 *
 * It talks to the same `/api/auth/*` routes as the server instance, so the
 * session cookie is shared between the two.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL ?? undefined,
  plugins: [adminClient()],
});
