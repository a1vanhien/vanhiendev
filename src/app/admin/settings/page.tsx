import { SettingsEditor } from "@/components/admin/settings-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getSiteSettings } from "@/lib/queries/settings";

/** The site-settings editor page. */
export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <AdminPageHeader
        title="Settings"
        description="Site-wide configuration: name, URL, contact details and features."
      />

      <SettingsEditor
        settings={{
          siteName: settings?.siteName ?? "Developer Portfolio",
          siteUrl: settings?.siteUrl ?? "http://localhost:3000",
          siteDescription: settings?.siteDescription ?? "",
          email: settings?.email ?? "",
          githubUrl: settings?.githubUrl ?? "",
          linkedinUrl: settings?.linkedinUrl ?? "",
          allowContactForm: settings?.allowContactForm ?? true,
          showCookieBanner: settings?.showCookieBanner ?? false,
        }}
      />
    </>
  );
}
