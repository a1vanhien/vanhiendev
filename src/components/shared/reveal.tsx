"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface RevealProps {
  children: ReactNode;
  /** Stagger delay in seconds. */
  delay?: number;
  /** Direction the element travels from. */
  direction?: "up" | "down" | "left" | "right" | "none";
  className?: string;
  as?: "div" | "section" | "li" | "article";
}

/**
 * Scroll-triggered entrance animation.
 *
 * Respects `prefers-reduced-motion` — the motion collapses to a plain fade
 * with no translation.
 */
export function Reveal({
  children,
  delay = 0,
  direction = "up",
  className,
  as = "div",
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  const offset = 12;
  const initial =
    reduceMotion || direction === "none"
      ? { opacity: 0 }
      : {
          opacity: 0,
          x: direction === "left" ? offset : direction === "right" ? -offset : 0,
          y: direction === "up" ? offset : direction === "down" ? -offset : 0,
        };

  const Component = motion[as];

  return (
    <Component
      className={cn(className)}
      initial={initial}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-64px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  );
}
