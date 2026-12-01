import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

/**
 * The better-auth route handler.
 *
 * Handles every auth endpoint: sign-in, sign-out, session, admin user
 * management, etc. All of them live under `/api/auth/*`.
 *
 * The auth instance is created lazily — `getAuth()` is only called when a
 * request actually arrives, so importing this module never opens a database
 * connection.
 */
export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(
  (request: Request) => getAuth().handler(request),
);
