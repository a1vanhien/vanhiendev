"use client";

import { AdminForm } from "@/components/admin/admin-form";
import {
  AdminCheckbox,
  AdminField,
  AdminFieldset,
  AdminInput,
  AdminTextarea,
} from "@/components/admin/admin-fields";
import { saveSettings } from "@/lib/actions/admin";

/** The site-settings editor. */
export function SettingsEditor({
  settings,
}: {
  settings: {
    siteName: string;
    siteUrl: string;
    siteDescription: string;
    email: string;
    githubUrl: string;
    linkedinUrl: string;
    allowContactForm: boolean;
    showCookieBanner: boolean;
  };
}) {
  const initial = {
    siteName: settings.siteName,
    siteUrl: settings.siteUrl,
    siteDescription: settings.siteDescription,
    email: settings.email,
    githubUrl: settings.githubUrl,
    linkedinUrl: settings.linkedinUrl,
    allowContactForm: settings.allowContactForm,
    showCookieBanner: settings.showCookieBanner,
  };

  return (
    <AdminForm
      action={async (values) =>
        saveSettings({
          siteName: values.siteName ?? "",
          siteUrl: values.siteUrl ?? "",
          siteDescription: values.siteDescription ?? "",
          email: values.email ?? "",
          githubUrl: values.githubUrl ?? "",
          linkedinUrl: values.linkedinUrl ?? "",
          allowContactForm: values.allowContactForm === "true",
          showCookieBanner: values.showCookieBanner === "true",
        })
      }
      submitLabel="Save settings"
    >
      {({ errors }) => (
        <>
          <AdminFieldset title="Site">
            <AdminField label="Site name" name="siteName" error={errors.siteName}>
              {(props) => <AdminInput {...props} defaultValue={initial.siteName} required />}
            </AdminField>

            <AdminField
              label="Site URL"
              name="siteUrl"
              error={errors.siteUrl}
              hint="Used for metadata, the sitemap and OpenGraph."
            >
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.siteUrl} required />}
            </AdminField>

            <AdminField label="Site description" name="siteDescription">
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.siteDescription} />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Contact">
            <AdminField label="Email" name="email" error={errors.email}>
              {(props) => <AdminInput {...props} type="email" defaultValue={initial.email} />}
            </AdminField>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="GitHub URL" name="githubUrl" error={errors.githubUrl}>
                {(props) => <AdminInput {...props} type="url" defaultValue={initial.githubUrl} />}
              </AdminField>

              <AdminField label="LinkedIn URL" name="linkedinUrl" error={errors.linkedinUrl}>
                {(props) => <AdminInput {...props} type="url" defaultValue={initial.linkedinUrl} />
                }
              </AdminField>
            </div>
          </AdminFieldset>

          <AdminFieldset title="Features">
            <AdminCheckbox
              label="Allow the contact form"
              name="allowContactForm"
              defaultChecked={initial.allowContactForm}
            />
            <AdminCheckbox
              label="Show the cookie banner"
              name="showCookieBanner"
              defaultChecked={initial.showCookieBanner}
            />
          </AdminFieldset>
        </>
      )}
    </AdminForm>
  );
}
