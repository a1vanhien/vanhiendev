import { cloneElement, isValidElement } from "react";
import type { ReactElement, ReactNode } from "react";

/**
 * A minimal `Slot` implementation.
 *
 * Merges the parent's props and className onto its single child element, so a
 * component can render as a different element (e.g. `<Button asChild>` wrapping
 * a `<Link>`) without losing the button's styling.
 *
 * Kept in-house rather than pulling in `@radix-ui/react-slot` — the behaviour
 * we need is small and fully understood.
 */
export interface SlotProps {
  children?: ReactNode;
  className?: string;
}

export function Slot({ children, className, ...slotProps }: SlotProps): ReactElement {
  if (!isValidElement(children)) {
    throw new Error("Slot expects a single valid React element as its child.");
  }

  const child = children as ReactElement<Record<string, unknown>>;
  const childProps = child.props;

  return cloneElement(child, {
    ...slotProps,
    ...childProps,
    className: [className, childProps.className].filter(Boolean).join(" "),
  } as Record<string, unknown>);
}
