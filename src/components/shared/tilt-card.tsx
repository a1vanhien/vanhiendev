"use client";

import { useMotionValue, useSpring, useTransform, motion, useReducedMotion } from "motion/react";
import { useCallback, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface TiltCardProps {
  children: ReactNode;
  /** The maximum tilt in degrees. */
  maxTilt?: number;
  /** Extra classes for the wrapper. */
  className?: string;
  /** Classes for the inner element that carries the transform. */
  contentClassName?: string;
}

/**
 * A card that tilts towards the cursor.
 *
 * Two effects are combined:
 *
 *  1. A 3D rotation driven by the pointer position, spring-smoothed so the
 *     card never feels jittery.
 *  2. The `--mouse-x` / `--mouse-y` CSS variables, which the `.card-glow`
 *     class uses to draw a gradient border that follows the cursor.
 *
 * The rotation collapses to zero when the visitor prefers reduced motion,
 * and the card is keyboard accessible: the glow border also appears on
 * `:focus-within`.
 */
export function TiltCard({ children, maxTilt = 7, className, contentClassName }: TiltCardProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 22, mass: 0.6 } as const;
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [maxTilt, -maxTilt]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-maxTilt, maxTilt]), springConfig);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const element = ref.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      x.set(px - 0.5);
      y.set(py - 0.5);

      element.style.setProperty("--mouse-x", `${px * 100}%`);
      element.style.setProperty("--mouse-y", `${py * 100}%`);
    },
    [x, y],
  );

  const handlePointerLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  if (reduceMotion) {
    return (
      <div ref={ref} className={cn("card-glow", className)}>
        <div className={contentClassName}>{children}</div>
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("card-glow [transform-style:preserve-3d]", className)}
      style={{ perspective: 1000 } as CSSProperties}
    >
      <motion.div
        className={cn("h-full w-full [transform-style:preserve-3d]", contentClassName)}
        style={{ rotateX, rotateY }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
