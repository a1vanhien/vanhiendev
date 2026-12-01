import Link from "next/link";
import { Container } from "@/components/layout/container";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export default async function NotFound() {
  const dict = await getDictionary();
  const basePath = `/${dict.locale}`;

  return (
    <Container size="md">
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <p className="font-mono text-sm uppercase tracking-widest text-accent">404</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {dict.notFound.title}
        </h1>
        <p className="max-w-md text-fg-muted">{dict.notFound.description}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href={basePath}
            className="inline-flex h-10 items-center rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            {dict.common.backToHome}
          </Link>
          <Link
            href={`${basePath}/projects`}
            className="inline-flex h-10 items-center rounded-pill border border-border bg-surface px-4 text-sm font-medium text-fg transition-colors hover:bg-surface-raised"
          >
            {dict.common.browseProjects}
          </Link>
        </div>
      </div>
    </Container>
  );
}
