import { SITE_NAME } from "@/config/site";

/**
 * The display name of the site.
 *
 * The owner enters their name in the admin **Profile** page, so the name is
 * taken from there. The stored `siteName` in the settings is only used as a
 * fallback when the profile has no (usable) name yet.
 *
 * The placeholder values from the seed (`[Your Name]`, `Developer Portfolio`)
 * are ignored — otherwise a fresh install would show the placeholder in the
 * footer and the navigation bar.
 */

const PLACEHOLDER_NAMES = new Set(["", "[your name]", "your name", "developer portfolio"]);

export function resolveSiteName(options: {
  profileName?: string | null;
  siteName?: string | null;
}): string {
  const profileName = options.profileName?.trim() ?? "";
  if (profileName && !PLACEHOLDER_NAMES.has(profileName.toLowerCase())) {
    return profileName;
  }

  const siteName = options.siteName?.trim() ?? "";
  if (siteName && !PLACEHOLDER_NAMES.has(siteName.toLowerCase())) {
    return siteName;
  }

  return SITE_NAME;
}
