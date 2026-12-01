/**
 * The blocking theme bootstrap script.
 *
 * It runs BEFORE the first paint so the correct theme is applied with no
 * flash of the wrong colours. Kept inline and dependency-free on purpose.
 *
 * Shared by every root layout (the public site, the login page and the admin
 * dashboard) so the behaviour is identical everywhere.
 */
export const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = theme;
  } catch (e) {
    document.documentElement.dataset.theme = 'dark';
  }
})();
`;
