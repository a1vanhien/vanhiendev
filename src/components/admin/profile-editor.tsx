"use client";

import { AdminForm } from "@/components/admin/admin-form";
import {
  AdminCheckbox,
  AdminField,
  AdminFieldset,
  AdminInput,
  AdminTextarea,
} from "@/components/admin/admin-fields";
import { saveProfile } from "@/lib/actions/admin";

/** The profile editor. */
export function ProfileEditor({
  profile,
}: {
  profile: {
    fullName: string;
    title: string;
    shortBio: string;
    bio: string;
    email: string;
    phone: string;
    location: string;
    availableForWork: boolean;
    yearsOfExperience: number;
    githubUrl: string;
    linkedinUrl: string;
    websiteUrl: string;
  };
}) {
  const initial = {
    fullName: profile.fullName,
    title: profile.title,
    shortBio: profile.shortBio,
    bio: profile.bio,
    email: profile.email,
    phone: profile.phone,
    location: profile.location,
    yearsOfExperience: String(profile.yearsOfExperience),
    githubUrl: profile.githubUrl,
    linkedinUrl: profile.linkedinUrl,
    websiteUrl: profile.websiteUrl,
    availableForWork: profile.availableForWork,
  };

  return (
    <AdminForm
      action={async (values) =>
        saveProfile({
          fullName: values.fullName ?? "",
          title: values.title ?? "",
          shortBio: values.shortBio ?? "",
          bio: values.bio ?? "",
          email: values.email ?? "",
          phone: values.phone ?? "",
          location: values.location ?? "",
          availableForWork: values.availableForWork === "true",
          yearsOfExperience: Number(values.yearsOfExperience ?? 0),
          githubUrl: values.githubUrl ?? "",
          linkedinUrl: values.linkedinUrl ?? "",
          websiteUrl: values.websiteUrl ?? "",
        })
      }
      submitLabel="Save profile"
    >
      {({ errors }) => (
        <>
          <AdminFieldset title="Identity">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Full name" name="fullName" error={errors.fullName}>
                {(props) => <AdminInput {...props} defaultValue={initial.fullName} required />}
              </AdminField>

              <AdminField label="Job title" name="title" error={errors.title}>
                {(props) => <AdminInput {...props} defaultValue={initial.title} required />}
              </AdminField>
            </div>

            <AdminField label="Short bio" name="shortBio" hint="One or two sentences.">
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.shortBio} />
              )}
            </AdminField>

            <AdminField label="Full bio" name="bio" hint="Markdown is supported.">
              {(props) => <AdminTextarea {...props} rows={12} defaultValue={initial.bio} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Email" name="email" error={errors.email}>
                {(props) => <AdminInput {...props} type="email" defaultValue={initial.email} />}
              </AdminField>

              <AdminField label="Phone" name="phone">
                {(props) => <AdminInput {...props} defaultValue={initial.phone} />}
              </AdminField>
            </div>

            <AdminField label="Location" name="location">
              {(props) => <AdminInput {...props} defaultValue={initial.location} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Links">
            <AdminField label="GitHub URL" name="githubUrl" error={errors.githubUrl}>
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.githubUrl} />
              }
            </AdminField>

            <AdminField label="LinkedIn URL" name="linkedinUrl" error={errors.linkedinUrl}>
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.linkedinUrl} />
              }
            </AdminField>

            <AdminField label="Website URL" name="websiteUrl" error={errors.websiteUrl}>
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.websiteUrl} />
              }
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Availability">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Years of experience" name="yearsOfExperience">
                {(props) => (
                  <AdminInput
                    {...props}
                    type="number"
                    min={0}
                    defaultValue={initial.yearsOfExperience}
                  />
                )}
              </AdminField>

              <div className="flex items-end">
                <AdminCheckbox
                  label="Available for work"
                  name="availableForWork"
                  defaultChecked={initial.availableForWork}
                />
              </div>
            </div>
          </AdminFieldset>
        </>
      )}
    </AdminForm>
  );
}
