import { SettingsEditor } from "@/components/admin/settings-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { SITE_NAME } from "@/config/site";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { getSiteSettings } from "@/lib/queries/settings";

/** The site-settings editor page. */
export default async function AdminSettingsPage() {
  const [settings, dict] = await Promise.all([getSiteSettings(), getAdminDictionary()]);

  return (
    <>
      <AdminPageHeader title={dict.settings.title} description={dict.settings.description} />

      <SettingsEditor
        settings={{
          siteName: settings?.siteName ?? SITE_NAME,
          siteUrl: settings?.siteUrl ?? "http://localhost:3000",
          siteDescription: settings?.siteDescription ?? "",
          email: settings?.email ?? "",
          githubUrl: settings?.githubUrl ?? "",
          linkedinUrl: settings?.linkedinUrl ?? "",
          allowContactForm: settings?.allowContactForm ?? true,
          showCookieBanner: settings?.showCookieBanner ?? false,
          accentColor: settings?.accentColor ?? "#6366f1",
        }}
      />
    </>
  );
}
