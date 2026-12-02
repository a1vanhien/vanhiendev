/**
 * The blocking theme bootstrap script.
 *
 * It runs BEFORE the first paint so the correct theme is applied with no
 * flash of the wrong colours. Kept inline and dependency-free on purpose.
 *
 * Shared by every root layout (the public site, the login page and the admin
 * dashboard) so the behaviour is identical everywhere.
 *
 * IDEMPOTENCY
 * ------------
 * The script is deliberately **idempotent**: it only applies a theme when
 * the document does not have one yet.
 *
 * This matters because the root layout remounts on a client-side
 * navigation — switching the language, for example, re-renders the layout
 * and re-runs this script. Without the guard, the script would overwrite the
 * theme the visitor had already chosen and the interface would snap back to
 * the system default (usually dark) on every language switch.
 *
 * WHERE THE PREFERENCE COMES FROM
 * -------------------------------
 *  1. `localStorage` — written by `ThemeProvider.setTheme()`.
 *  2. The `theme` cookie — written at the same time, so the choice survives
 *     a full navigation and is available even when `localStorage` is
 *     unavailable (private browsing).
 *
 * An explicit "light" or "dark" always wins; "system" falls back to the
 * operating system's preference.
 */
export const themeScript = `
(function () {
  try {
    var root = document.documentElement;

    // Another instance of this script already applied a theme — keep it.
    if (root.dataset.theme === 'light' || root.dataset.theme === 'dark') {
      return;
    }

    function readCookie(name) {
      var match = document.cookie.match(new RegExp('(^|; )' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : null;
    }

    var stored = null;
    try {
      stored = localStorage.getItem('theme');
    } catch (e) {
      stored = null;
    }

    if (stored !== 'light' && stored !== 'dark') {
      stored = readCookie('theme');
    }

    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

    root.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;
