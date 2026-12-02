import { domGuardScript } from "@/lib/dom-guard-script";
import { themeScript } from "@/lib/theme-script";

/**
 * The shared <head> content of every root layout.
 *
 * Two blocking scripts run before the first paint:
 *
 *  1. `themeScript` — applies the stored colour scheme so there is no flash
 *     of the wrong theme.
 *  2. `domGuardScript` — makes `Node.insertBefore` fault-tolerant, so a
 *     third-party DOM mutation (the browser's built-in translator is the
 *     usual culprit) can never crash the React tree with a
 *     `NotFoundError`.
 *
 * It renders the *contents* of the `<head>` element — the element itself
 * stays in the layout, where Next.js expects it.
 *
 * @param options.notranslate - Opt out of the browser's built-in
 *   translation. Used by the admin area and the login page, where a
 *   translated DOM would break the interface (and where the content is
 *   English-only anyway).
 */
export function RootHeadContent({ notranslate = false }: { notranslate?: boolean }) {
  return (
    <>
      {notranslate ? <meta name="google" content="notranslate" /> : null}
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <script dangerouslySetInnerHTML={{ __html: domGuardScript }} />
    </>
  );
}
