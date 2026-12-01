import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import { cn } from "@/lib/utils/cn";

export interface MarkdownProps {
  children: string;
  className?: string;
  /**
   * Demote the headings by this many levels.
   *
   * The blog post page already renders the post title as the page `<h1>`, so
   * the Markdown body starts at `<h2>`. Without this, a post whose body
   * begins with `# Title` would produce two `<h1>` elements.
   */
  headingOffset?: number;
}

/**
 * Renders Markdown content.
 *
 * The HTML is **sanitised** (`rehype-sanitize`) before it reaches the DOM, so
 * a compromised or careless database entry can never inject a script tag.
 */
export function Markdown({ children, className, headingOffset = 0 }: MarkdownProps) {
  return (
    <div
      className={cn(
        "prose prose-neutral max-w-none dark:prose-invert",
        "prose-headings:tracking-tight prose-headings:font-bold",
        "prose-a:text-accent prose-a:no-underline hover:prose-a:underline",
        "prose-code:before:content-none prose-code:after:content-none",
        "prose-pre:rounded-card prose-pre:border prose-pre:border-border prose-pre:bg-surface-raised",
        "prose-img:rounded-card",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, [rehypeHighlight, { detect: true }]]}
        components={{
          h1: headingOffset >= 1 ? "h2" : "h1",
          h2: headingOffset >= 2 ? "h3" : headingOffset === 1 ? "h2" : "h2",
          h3: headingOffset >= 3 ? "h4" : headingOffset >= 1 ? "h3" : "h3",
          h4: headingOffset >= 1 ? "h5" : "h4",
          h5: headingOffset >= 1 ? "h6" : "h5",
          h6: headingOffset >= 1 ? "h6" : "h6",
          a: ({ href, children: linkChildren }) => (
            <a
              href={href}
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              {linkChildren}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
