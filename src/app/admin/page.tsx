import Link from "next/link";
import { ArrowRight, FileText, FolderGit2, Inbox, Wrench } from "lucide-react";
import { AdminPageHeader, StatCard } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminMessages, getAdminPosts, getAdminProjects, getAdminStats } from "@/lib/queries/admin";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { formatDate } from "@/lib/utils/format";

/**
 * The admin dashboard.
 *
 * The landing page of the admin area: headline counters plus the most recent
 * content, so the owner can see at a glance what needs attention.
 */
export default async function AdminDashboardPage() {
  const [stats, projects, posts, messages, dict] = await Promise.all([
    getAdminStats(),
    getAdminProjects(),
    getAdminPosts(),
    getAdminMessages(),
    getAdminDictionary(),
  ]);

  const recentPosts = posts.slice(0, 5);
  const unreadMessages = messages.filter((message) => !message.isRead && !message.isSpam).slice(0, 5);

  return (
    <>
      <AdminPageHeader title={dict.dashboard.title} description={dict.dashboard.description} />

      <section
        aria-label={dict.dashboard.statsLabel}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label={dict.dashboard.projects}
          value={stats.projects}
          hint={dict.dashboard.projectsHint.replace("{published}", String(stats.publishedProjects))}
          icon={FolderGit2}
        />
        <StatCard
          label={dict.dashboard.posts}
          value={stats.posts}
          hint={dict.dashboard.postsHint
            .replace("{published}", String(stats.publishedPosts))
            .replace("{drafts}", String(stats.drafts))}
          icon={FileText}
        />
        <StatCard
          label={dict.dashboard.skills}
          value={stats.skills}
          hint={dict.dashboard.skillsHint}
          icon={Wrench}
        />
        <StatCard
          label={dict.dashboard.messages}
          value={stats.messages}
          hint={dict.dashboard.messagesHint.replace("{unread}", String(stats.unreadMessages))}
          icon={Inbox}
          accent={stats.unreadMessages > 0}
        />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">{dict.dashboard.recentPosts}</h2>
            <Link
              href="/admin/blog"
              className="inline-flex items-center gap-1 text-sm text-accent hover:underline"
            >
              <span>{dict.common.viewAll}</span> <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <p className="rounded-card border border-dashed border-border bg-surface/50 px-4 py-8 text-center text-sm text-fg-muted">
              {dict.dashboard.noPosts}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {recentPosts.map((post) => (
                <li
                  key={post.id}
                  className="flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{post.title}</p>
                    <p className="text-xs text-fg-subtle">{formatDate(post.updatedAt, dict.locale)}</p>
                  </div>
                  <Badge variant={post.status === "published" ? "success" : "warning"}>
                    {post.status === "published" ? dict.common.published : dict.common.draft}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">{dict.dashboard.recentMessages}</h2>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-sm text-accent hover:underline"
            >
              <span>{dict.common.viewAll}</span> <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {unreadMessages.length === 0 ? (
            <p className="rounded-card border border-dashed border-border bg-surface/50 px-4 py-8 text-center text-sm text-fg-muted">
              {dict.dashboard.noMessages}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {unreadMessages.map((message) => (
                <li
                  key={message.id}
                  className="flex flex-col gap-1 rounded-card border border-border bg-surface px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium">{message.name}</p>
                    <span className="shrink-0 text-xs text-fg-subtle">
                      {formatDate(message.createdAt, dict.locale)}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-fg-muted">{message.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">{dict.dashboard.projects}</h2>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1 text-sm text-accent hover:underline"
          >
            <span>{dict.common.manage}</span> <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <p className="rounded-card border border-dashed border-border bg-surface/50 px-4 py-8 text-center text-sm text-fg-muted">
            {dict.dashboard.noProjects}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {projects.slice(0, 6).map((project) => (
              <li
                key={project.id}
                className="flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{project.title}</p>
                  <p className="truncate text-xs text-fg-subtle">/{project.slug}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {project.isFeatured ? (
                    <Badge variant="accent">{dict.common.featured}</Badge>
                  ) : null}
                  <Badge variant={project.isPublished ? "success" : "outline"}>
                    {project.isPublished ? dict.common.published : dict.common.draft}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
