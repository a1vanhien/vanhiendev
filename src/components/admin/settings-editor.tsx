"use client";

import { AdminForm } from "@/components/admin/admin-form";
import {
  AdminCheckbox,
  AdminField,
  AdminFieldset,
  AdminInput,
  AdminTextarea,
} from "@/components/admin/admin-fields";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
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
  const dict = useAdminDictionary();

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
      submitLabel={dict.settings.submit}
    >
      {({ errors }) => (
        <>
          <AdminFieldset title={dict.settings.site}>
            <AdminField label={dict.settings.siteName} name="siteName" error={errors.siteName}>
              {(props) => <AdminInput {...props} defaultValue={initial.siteName} required />}
            </AdminField>

            <AdminField
              label={dict.settings.siteUrl}
              name="siteUrl"
              error={errors.siteUrl}
              hint={dict.settings.siteUrlHint}
            >
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.siteUrl} required />}
            </AdminField>

            <AdminField label={dict.settings.siteDescription} name="siteDescription">
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.siteDescription} />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title={dict.settings.contact}>
            <AdminField label={dict.settings.email} name="email" error={errors.email}>
              {(props) => <AdminInput {...props} type="email" defaultValue={initial.email} />}
            </AdminField>

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.settings.githubUrl} name="githubUrl" error={errors.githubUrl}>
                {(props) => <AdminInput {...props} type="url" defaultValue={initial.githubUrl} />}
              </AdminField>

              <AdminField label={dict.settings.linkedinUrl} name="linkedinUrl" error={errors.linkedinUrl}>
                {(props) => <AdminInput {...props} type="url" defaultValue={initial.linkedinUrl} />}
              </AdminField>
            </div>
          </AdminFieldset>

          <AdminFieldset title={dict.settings.features}>
            <AdminCheckbox
              label={dict.settings.allowContactForm}
              name="allowContactForm"
              defaultChecked={initial.allowContactForm}
            />
            <AdminCheckbox
              label={dict.settings.showCookieBanner}
              name="showCookieBanner"
              defaultChecked={initial.showCookieBanner}
            />
          </AdminFieldset>
        </>
      )}
    </AdminForm>
  );
}
