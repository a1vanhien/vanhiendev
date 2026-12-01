import "server-only";

import { prisma } from "@/lib/db";
import { logDatabaseUnavailable } from "@/lib/queries/helpers";

/**
 * Admin read layer.
 *
 * These queries are deliberately **not** cached: the dashboard always shows
 * the current state of the database, and a stale dashboard is worse than a
 * slightly slower one.
 */

export interface AdminStats {
  projects: number;
  publishedProjects: number;
  posts: number;
  publishedPosts: number;
  drafts: number;
  skills: number;
  messages: number;
  unreadMessages: number;
}

/** The headline counters shown on the dashboard. */
export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [projects, publishedProjects, posts, publishedPosts, drafts, skills, messages, unreadMessages] =
      await Promise.all([
        prisma.project.count(),
        prisma.project.count({ where: { isPublished: true } }),
        prisma.blogPost.count(),
        prisma.blogPost.count({ where: { status: "published" } }),
        prisma.blogPost.count({ where: { status: "draft" } }),
        prisma.skill.count(),
        prisma.contactMessage.count({ where: { isSpam: false } }),
        prisma.contactMessage.count({ where: { isSpam: false, isRead: false } }),
      ]);

    return {
      projects,
      publishedProjects,
      posts,
      publishedPosts,
      drafts,
      skills,
      messages,
      unreadMessages,
    };
  } catch (error) {
    logDatabaseUnavailable("admin stats", error);
    return {
      projects: 0,
      publishedProjects: 0,
      posts: 0,
      publishedPosts: 0,
      drafts: 0,
      skills: 0,
      messages: 0,
      unreadMessages: 0,
    };
  }
}

export interface AdminProjectRow {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  isFeatured: boolean;
  order: number;
  updatedAt: Date;
}

/** Every project, published or not. */
export async function getAdminProjects(): Promise<AdminProjectRow[]> {
  try {
    const rows = await prisma.project.findMany({
      orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        isPublished: true,
        isFeatured: true,
        order: true,
        updatedAt: true,
      },
    });
    return rows;
  } catch (error) {
    logDatabaseUnavailable("admin projects", error);
    return [];
  }
}

export interface AdminPostRow {
  id: string;
  slug: string;
  title: string;
  status: string;
  isFeatured: boolean;
  publishedAt: Date | null;
  updatedAt: Date;
}

/** Every blog post, published or not. */
export async function getAdminPosts(): Promise<AdminPostRow[]> {
  try {
    const rows = await prisma.blogPost.findMany({
      orderBy: [{ updatedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
        isFeatured: true,
        publishedAt: true,
        updatedAt: true,
      },
    });
    return rows;
  } catch (error) {
    logDatabaseUnavailable("admin posts", error);
    return [];
  }
}

export interface AdminMessageRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  isSpam: boolean;
  createdAt: Date;
}

/** Every contact message, newest first. */
export async function getAdminMessages(): Promise<AdminMessageRow[]> {
  try {
    return await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
    });
  } catch (error) {
    logDatabaseUnavailable("admin messages", error);
    return [];
  }
}

export interface AdminSkillRow {
  id: string;
  name: string;
  category: string;
  level: number;
  order: number;
}

/** Every skill. */
export async function getAdminSkills(): Promise<AdminSkillRow[]> {
  try {
    return await prisma.skill.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
      select: { id: true, name: true, category: true, level: true, order: true },
    });
  } catch (error) {
    logDatabaseUnavailable("admin skills", error);
    return [];
  }
}

export interface AdminExperienceRow {
  id: string;
  company: string;
  position: string;
  isCurrent: boolean;
  order: number;
  startDate: Date | null;
  endDate: Date | null;
}

/** Every work-experience entry. */
export async function getAdminExperience(): Promise<AdminExperienceRow[]> {
  try {
    return await prisma.experience.findMany({
      orderBy: [{ order: "asc" }, { startDate: "desc" }],
      select: {
        id: true,
        company: true,
        position: true,
        isCurrent: true,
        order: true,
        startDate: true,
        endDate: true,
      },
    });
  } catch (error) {
    logDatabaseUnavailable("admin experience", error);
    return [];
  }
}
