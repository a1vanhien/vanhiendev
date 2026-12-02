"use client";

import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/shared/brand-icons";
import { cn } from "@/lib/utils/cn";

export type SocialIconName = "github" | "linkedin" | "twitter" | "email";

export interface SocialLink {
  label: string;
  href: string;
  icon: SocialIconName;
}

const ICONS = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  twitter: TwitterIcon,
  email: Mail,
} as const;

export interface SocialLinksProps {
  links: readonly SocialLink[];
  className?: string;
  size?: "sm" | "md" | "lg";
  /** Show the label next to the icon. */
  showLabels?: boolean;
}
const SIZES = {
  sm: "size-8",
  md: "size-10",
  lg: "size-11",
} as const;

export function SocialLinks({
  links,
  className,
  size = "md",
  showLabels = false,
}: SocialLinksProps) {
  if (links.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-3", className)}>
      {links.map((link) => {
        const Icon = ICONS[link.icon];
        return (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "rounded-pill border-border bg-surface inline-flex items-center justify-center gap-2 border",
                "text-fg-muted hover:border-accent/50 hover:text-fg transition-colors",
                "focus-visible:outline-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                SIZES[size],
                showLabels && "w-auto px-4",
              )}
              aria-label={link.label}
              title={link.label}
            >
              <Icon className="size-4" />
              {showLabels ? <span className="text-sm">{link.label}</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
