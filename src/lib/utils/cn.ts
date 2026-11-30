import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge conditional class names, resolving Tailwind conflicts.
 * The single class-name helper used across the project.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
