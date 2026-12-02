import { cn } from "@/lib/utils/cn";

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /**
   * The heading level.
   *
   * Use `"1"` for the main heading of a page (so the page has exactly one
   * `<h1>`) and `"2"` for a section within the home page.
   */
  level?: 1 | 2 | 3;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  level = 2,
  className,
}: SectionHeadingProps) {
  const Heading = `h${level}` as "h1" | "h2" | "h3";

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <span className="text-gradient text-xs font-semibold tracking-widest uppercase">
          {eyebrow}
        </span>
      ) : null}
      <Heading
        className={cn(
          "font-bold tracking-tight",
          level === 1 && "text-3xl sm:text-4xl",
          level === 2 && "text-2xl sm:text-3xl",
          level === 3 && "text-xl",
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p className={cn("text-fg-muted max-w-2xl", align === "center" && "mx-auto")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
