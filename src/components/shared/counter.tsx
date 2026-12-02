"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils/cn";

export interface CounterProps {
  /** The final value. */
  value: number;
  /** The animation duration in milliseconds. */
  duration?: number;
  /** Optional suffix, e.g. "+" or "%". */
  suffix?: string;
  /** Optional prefix. */
  prefix?: string;
  /** Number of decimal places. */
  decimals?: number;
  className?: string;
}

/**
 * A number that counts up when it scrolls into view.
 *
 * The counting is done with a plain `requestAnimationFrame` loop rather than
 * a library, so the component adds no extra JavaScript to the bundle.
 *
 * When the visitor prefers reduced motion the final value is rendered
 * straight away.
 */
export function Counter({
  value,
  duration = 1400,
  suffix = "",
  prefix = "",
  decimals = 0,
  className,
}: CounterProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    // Reduced motion: show the final value straight away. The update happens
    // inside a microtask so it is not a synchronous `setState` in the effect
    // body.
    if (reduceMotion) {
      queueMicrotask(() => setDisplay(value));
      return;
    }

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting || started.current) return;

        started.current = true;
        observer.disconnect();

        const start = performance.now();

        const tick = (now: number): void => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // easeOutExpo — fast at first, then gently settling.
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

          setDisplay(value * eased);

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            setDisplay(value);
          }
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [value, duration, reduceMotion]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}
