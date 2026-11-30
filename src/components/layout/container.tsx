import { cn } from "@/lib/utils/cn";
import type { ElementType, HTMLAttributes } from "react";

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  size?: "sm" | "md" | "lg" | "full";
}

const SIZES = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-7xl",
  full: "max-w-none",
} as const;

export function Container({
  as: Tag = "div",
  size = "lg",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn("mx-auto w-full px-6 sm:px-8", SIZES[size], className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
