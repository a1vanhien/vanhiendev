/**
 * Idempotent demo seed.
 *
 * All personal content here is PLACEHOLDER data — deliberately generic and
 * clearly marked, so no fabricated personal history is presented as fact.
 * The site owner replaces everything through the admin dashboard.
 *
 * Run with: `npm run db:seed`
 */

import { loadEnvironment } from "../scripts/load-env";

loadEnvironment();

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "@better-auth/utils/password";
import { PrismaClient } from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env.local and fill it in.",
  );
}

// TLS mode mirrors the application's own resolution (see `src/lib/db.ts`):
// `verify-full` in production, `no-verify` otherwise, `disable` when the
// environment explicitly asks for a plain (non-TLS) connection.
const sslMode =
  process.env.DATABASE_SSL ?? (process.env.NODE_ENV === "production" ? "verify-full" : "no-verify");

const adapter = new PrismaPg({
  connectionString: databaseUrl,
  ssl:
    sslMode === "disable"
      ? false
      : sslMode === "verify-full"
        ? { rejectUnauthorized: true }
        : { rejectUnauthorized: false },
});

const prisma = new PrismaClient({ adapter });

// ---------------------------------------------------------------------------
// Placeholder data
// ---------------------------------------------------------------------------

const PLACEHOLDER = {
  fullName: "[Your Name]",
  title: "Software Developer",
  email: "you@example.com",
  github: "https://github.com/your-username",
  linkedin: "https://www.linkedin.com/in/your-username",
};

const skills = [
  { name: "TypeScript", category: "language", level: 5, order: 1 },
  { name: "JavaScript", category: "language", level: 5, order: 2 },
  { name: "React", category: "framework", level: 5, order: 3 },
  { name: "Next.js", category: "framework", level: 4, order: 4 },
  { name: "Node.js", category: "runtime", level: 4, order: 5 },
  { name: "PostgreSQL", category: "database", level: 4, order: 6 },
  { name: "Prisma", category: "database", level: 4, order: 7 },
  { name: "Docker", category: "devops", level: 3, order: 8 },
  { name: "Git", category: "tool", level: 5, order: 9 },
  { name: "Tailwind CSS", category: "framework", level: 5, order: 10 },
];

const projects = [
  {
    slug: "sample-project-alpha",
    title: "Sample Project Alpha",
    summary: "Placeholder project — a short description of what this project does.",
    description:
      "Replace this with the real project description. Write about the context, your role and the outcome.",
    problem: "Describe the problem this project addressed.",
    solution: "Describe the approach you took and why.",
    features: [
      "Placeholder feature one",
      "Placeholder feature two",
      "Placeholder feature three",
    ],
    isFeatured: true,
    order: 1,
  },
  {
    slug: "sample-project-beta",
    title: "Sample Project Beta",
    summary: "A second placeholder project demonstrating the card and filter layout.",
    description:
      "Replace this with the real project description. Write about the context, your role and the outcome.",
    problem: "Describe the problem this project addressed.",
    solution: "Describe the approach you took and why.",
    features: ["Placeholder feature one", "Placeholder feature two"],
    isFeatured: true,
    order: 2,
  },
  {
    slug: "sample-project-gamma",
    title: "Sample Project Gamma",
    summary: "A third placeholder project, unpublished — set `isPublished` in the admin UI.",
    description: "Replace this with the real project description.",
    problem: "",
    solution: "",
    features: [],
    isFeatured: false,
    order: 3,
  },
];

const blogPosts = [
  {
    slug: "getting-started-with-nextjs-16",
    title: "Getting Started with Next.js 16",
    excerpt:
      "Placeholder article. A short summary that appears on the blog index and in search results.",
    content: `# Getting Started with Next.js 16

> This is **placeholder content**. Replace it with a real article through the admin dashboard.

## Introduction

Write the opening paragraph here — what the reader will learn and why it matters.

## Key ideas

- Point one
- Point two
- Point three

\`\`\`ts
// Code blocks are highlighted server-side, with no client-side JS cost.
export function greet(name: string): string {
  return \`Hello, \${name}\`;
}
\`\`\`

## Conclusion

Wrap up with the takeaway and a link to related content.
`,
    status: "published",
    isFeatured: true,
    readingTimeMinutes: 3,
    categoryName: "Engineering",
    tagNames: ["Next.js", "React", "TypeScript"],
  },
  {
    slug: "designing-a-prisma-schema",
    title: "Designing a Prisma Schema for a Portfolio",
    excerpt:
      "Placeholder article covering data modelling decisions, relations and indexing strategy.",
    content: `# Designing a Prisma Schema for a Portfolio

> This is **placeholder content**. Replace it with a real article through the admin dashboard.

## Why model explicitly?

Explain the reasoning here.

## Relations

Describe the chosen relations and the trade-offs.
`,
    status: "published",
    isFeatured: false,
    readingTimeMinutes: 5,
    categoryName: "Engineering",
    tagNames: ["Prisma", "PostgreSQL"],
  },
  {
    slug: "draft-article-example",
    title: "Draft Article Example",
    excerpt: "Placeholder draft — invisible on the public blog until published.",
    content: `# Draft Article Example

> Draft content. This post is **not** visible on the public blog.
`,
    status: "draft",
    isFeatured: false,
    readingTimeMinutes: 1,
    categoryName: "Engineering",
    tagNames: [],
  },
];

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  console.info("→ Seeding database...\n");

  // --- Admin user ----------------------------------------------------------
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "admin" },
    create: {
      name: PLACEHOLDER.fullName,
      email: adminEmail,
      emailVerified: true,
      role: "admin",
    },
  });
  console.info(`  ✓ admin user: ${admin.email}`);

  // The credential account is created with better-auth's own hashing so the
  // stored hash always matches what the library verifies at sign-in.
  const existingAccount = await prisma.account.findFirst({
    where: { userId: admin.id, providerId: "credential" },
    select: { id: true },
  });

  if (!existingAccount) {
    const hashed = await hashPassword(adminPassword);
    await prisma.account.create({
      data: {
        accountId: admin.id,
        providerId: "credential",
        userId: admin.id,
        password: hashed,
      },
    });
    console.info("  ✓ admin credential account created");
    if (!process.env.SEED_ADMIN_PASSWORD) {
      console.warn(
        '  ⚠ SEED_ADMIN_PASSWORD was not set — the default password is "ChangeMe123!".\n' +
          "    Change it immediately after the first sign-in.",
      );
    }
  } else {
    console.info("  ✓ admin credential account already exists");
  }

  // --- Profile -------------------------------------------------------------
  await prisma.profile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      fullName: PLACEHOLDER.fullName,
      title: PLACEHOLDER.title,
      shortBio:
        "Placeholder short introduction. Replace this with one or two sentences describing who you are and what you build.",
      bio:
        "Placeholder biography. Replace this with the long-form story of your background, your focus areas and how you work.",
      journey:
        "Placeholder learning journey. Describe where you started, what you learned along the way and where you are heading next.",
      email: PLACEHOLDER.email,
      location: "[Your City, Country]",
      availableForWork: true,
      yearsOfExperience: 0,
      githubUrl: PLACEHOLDER.github,
      linkedinUrl: PLACEHOLDER.linkedin,
      interests: ["Web Development", "Developer Experience", "Open Source"],
    },
  });
  console.info("  ✓ profile");

  // --- Site settings -------------------------------------------------------
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "Developer Portfolio",
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      siteDescription:
        "Personal developer portfolio — projects, experience, technical writing and contact information.",
      defaultTheme: "system",
      accentColor: "#6366f1",
      email: PLACEHOLDER.email,
      githubUrl: PLACEHOLDER.github,
      linkedinUrl: PLACEHOLDER.linkedin,
      allowContactForm: true,
      showCookieBanner: false,
    },
  });
  console.info("  ✓ site settings");

  // --- Skills --------------------------------------------------------------
  const skillIds = new Map<string, string>();
  for (const skill of skills) {
    const existing = await prisma.skill.findFirst({
      where: { name: skill.name },
      select: { id: true },
    });

    const row = existing
      ? await prisma.skill.update({
          where: { id: existing.id },
          data: {
            category: skill.category,
            level: skill.level,
            order: skill.order,
          },
        })
      : await prisma.skill.create({ data: skill });

    skillIds.set(skill.name, row.id);
  }
  console.info(`  ✓ ${skills.length} skills`);

  // --- Projects ------------------------------------------------------------
  for (const project of projects) {
    const row = await prisma.project.upsert({
      where: { slug: project.slug },
      update: {
        title: project.title,
        summary: project.summary,
        description: project.description,
        problem: project.problem,
        solution: project.solution,
        features: project.features,
        isFeatured: project.isFeatured,
        order: project.order,
      },
      create: {
        ...project,
        isPublished: project.slug !== "sample-project-gamma",
      },
    });

    // Link the first three skills to each project.
    const linked = skills.slice(0, 3).map((skill) => skill.name);
    for (const [index, name] of linked.entries()) {
      const skillId = skillIds.get(name);
      if (!skillId) continue;
      await prisma.projectSkill.upsert({
        where: { projectId_skillId: { projectId: row.id, skillId } },
        update: { order: index },
        create: { projectId: row.id, skillId, order: index },
      });
    }
  }
  console.info(`  ✓ ${projects.length} projects`);

  // --- Experience, education, certificates (placeholders) ------------------
  const profile = await prisma.profile.findUniqueOrThrow({ where: { id: "default" } });

  const experienceCount = await prisma.experience.count({ where: { profileId: profile.id } });
  if (experienceCount === 0) {
    await prisma.experience.create({
      data: {
        profileId: profile.id,
        company: "[Company A]",
        position: "[Software Developer]",
        description:
          "Placeholder description. Replace with what you owned, what you shipped and the measurable outcome.",
        location: "[City, Country]",
        employmentType: "full-time",
        isCurrent: true,
        order: 1,
      },
    });
  }
  console.info("  ✓ experience");

  const educationCount = await prisma.education.count({ where: { profileId: profile.id } });
  if (educationCount === 0) {
    await prisma.education.create({
      data: {
        profileId: profile.id,
        institution: "[Your University]",
        degree: "[Your Degree]",
        fieldOfStudy: "[Your Field of Study]",
        description: "Placeholder description of your studies and relevant coursework.",
        order: 1,
      },
    });
  }
  console.info("  ✓ education");

  const certificateCount = await prisma.certificate.count({ where: { profileId: profile.id } });
  if (certificateCount === 0) {
    await prisma.certificate.create({
      data: {
        profileId: profile.id,
        name: "[Certification Name]",
        issuer: "[Issuing Organization]",
        order: 1,
      },
    });
  }
  console.info("  ✓ certificates");

  // --- Blog ----------------------------------------------------------------
  for (const post of blogPosts) {
    const category = await prisma.blogCategory.upsert({
      where: { name: post.categoryName },
      update: {},
      create: {
        name: post.categoryName,
        slug: post.categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        order: 1,
      },
    });

    const row = await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        status: post.status,
        isFeatured: post.isFeatured,
        readingTimeMinutes: post.readingTimeMinutes,
        categoryId: category.id,
        publishedAt: post.status === "published" ? new Date() : null,
      },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        status: post.status,
        isFeatured: post.isFeatured,
        readingTimeMinutes: post.readingTimeMinutes,
        categoryId: category.id,
        publishedAt: post.status === "published" ? new Date() : null,
      },
    });

    for (const tagName of post.tagNames) {
      const tag = await prisma.blogTag.upsert({
        where: { name: tagName },
        update: {},
        create: {
          name: tagName,
          slug: tagName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        },
      });
      await prisma.blogPostTag.upsert({
        where: { postId_tagId: { postId: row.id, tagId: tag.id } },
        update: {},
        create: { postId: row.id, tagId: tag.id },
      });
    }
  }
  console.info(`  ✓ ${blogPosts.length} blog posts`);

  console.info("\n✓ Seed complete.\n");
}

main()
  .catch((error: unknown) => {
    console.error("\n✗ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
