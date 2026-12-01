import { ProfileEditor } from "@/components/admin/profile-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getProfile } from "@/lib/queries/profile";

/** The profile editor page. */
export default async function AdminProfilePage() {
  const profile = await getProfile();

  return (
    <>
      <AdminPageHeader
        title="Profile"
        description="The information shown on the about page and in the hero section."
      />

      <ProfileEditor
        profile={{
          fullName: profile?.fullName ?? "",
          title: profile?.title ?? "",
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
