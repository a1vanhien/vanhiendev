import { ProfileEditor } from "@/components/admin/profile-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { getProfile } from "@/lib/queries/profile";
import { getServerEnv } from "@/lib/env";

/** The profile editor page. */
export default async function AdminProfilePage() {
  const [profile, dict] = await Promise.all([getProfile(), getAdminDictionary()]);
  const { MAX_UPLOAD_MB } = getServerEnv({ strict: false });

  return (
    <>
      <AdminPageHeader title={dict.profile.title} description={dict.profile.description} />

      <ProfileEditor
        maxUploadMb={MAX_UPLOAD_MB}
        profile={{
          fullName: profile?.fullName ?? "",
          title: profile?.title ?? "",
          avatarUrl: profile?.avatarUrl ?? "",
          shortBio: profile?.shortBio ?? "",
          bio: profile?.bio ?? "",
          email: profile?.email ?? "",
          phone: profile?.phone ?? "",
          location: profile?.location ?? "",
          availableForWork: profile?.availableForWork ?? true,
          yearsOfExperience: profile?.yearsOfExperience ?? 0,
          githubUrl: profile?.githubUrl ?? "",
          linkedinUrl: profile?.linkedinUrl ?? "",
          websiteUrl: profile?.websiteUrl ?? "",
        }}
      />
    </>
  );
}
