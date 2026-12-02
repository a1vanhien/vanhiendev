"use client";

import { AdminForm } from "@/components/admin/admin-form";
import {
  AdminCheckbox,
  AdminField,
  AdminFieldset,
  AdminInput,
  AdminTextarea,
} from "@/components/admin/admin-fields";
import { AvatarUploader } from "@/components/admin/avatar-uploader";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { saveProfile } from "@/lib/actions/admin";

/** The profile editor. */
export function ProfileEditor({
  profile,
  maxUploadMb,
}: {
  profile: {
    fullName: string;
    title: string;
    avatarUrl: string;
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
  /** The maximum upload size, in megabytes. */
  maxUploadMb: number;
}) {
  const dict = useAdminDictionary();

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
          avatarUrl: values.avatarUrl ?? "",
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
      submitLabel={dict.profile.submit}
    >
      {({ errors }) => (
        <>
          <AdminFieldset title={dict.profile.identity}>
            <AvatarUploader initialUrl={profile.avatarUrl} maxSizeMb={maxUploadMb} />

            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.profile.fullName} name="fullName" error={errors.fullName}>
                {(props) => <AdminInput {...props} defaultValue={initial.fullName} required />}
              </AdminField>

              <AdminField label={dict.profile.jobTitle} name="title" error={errors.title}>
                {(props) => <AdminInput {...props} defaultValue={initial.title} required />}
              </AdminField>
            </div>

            <AdminField
              label={dict.profile.shortBio}
              name="shortBio"
              hint={dict.profile.shortBioHint}
            >
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.shortBio} />
              )}
            </AdminField>

            <AdminField label={dict.profile.bio} name="bio" hint={dict.profile.bioHint}>
              {(props) => <AdminTextarea {...props} rows={12} defaultValue={initial.bio} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title={dict.profile.contact}>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.profile.email} name="email" error={errors.email}>
                {(props) => <AdminInput {...props} type="email" defaultValue={initial.email} />}
              </AdminField>

              <AdminField label={dict.profile.phone} name="phone">
                {(props) => <AdminInput {...props} defaultValue={initial.phone} />}
              </AdminField>
            </div>

            <AdminField label={dict.profile.location} name="location">
              {(props) => <AdminInput {...props} defaultValue={initial.location} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title={dict.profile.links}>
            <AdminField label={dict.profile.githubUrl} name="githubUrl" error={errors.githubUrl}>
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.githubUrl} />}
            </AdminField>

            <AdminField label={dict.profile.linkedinUrl} name="linkedinUrl" error={errors.linkedinUrl}>
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.linkedinUrl} />}
            </AdminField>

            <AdminField label={dict.profile.websiteUrl} name="websiteUrl" error={errors.websiteUrl}>
              {(props) => <AdminInput {...props} type="url" defaultValue={initial.websiteUrl} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title={dict.profile.availability}>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.profile.yearsOfExperience} name="yearsOfExperience">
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
                  label={dict.profile.availableForWork}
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
