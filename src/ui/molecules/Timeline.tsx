import type { ReactNode } from "react";

/**
 * One timeline pattern for the whole app (activity feed, "what happens next").
 * The line runs only between dots: nothing above the first, nothing below the last.
 * Each dot has a 3px ring in the page colour, so the line stops just short of it.
 *
 * `y` is the dot's centre from the top of the item (the middle of its first text line);
 * `gap` is the space between items, so the line reaches the next dot.
 */
export function TimelineItem({
  dot,
  last,
  y,
  gap = 0,
  className = "",
  children,
}: {
  dot: "primary" | "muted" | "quiet" | "next";
  last: boolean;
  y: number;
  gap?: number;
  className?: string;
  children: ReactNode;
}) {
  const fill = {
    primary: "bg-primary",
    muted: "bg-ink-muted",
    quiet: "bg-line",
    next: "border-[1.5px] border-line bg-surface",
  }[dot];
  return (
    <li className={`relative pl-5 ${className}`}>
      {!last && <span aria-hidden className="absolute left-[4px] w-px bg-line" style={{ top: y, bottom: -(gap + y) }} />}
      <span
        aria-hidden
        className={`absolute left-0 size-[9px] rounded-full shadow-[0_0_0_3px_var(--ap-surface)] ${fill}`}
        style={{ top: y - 4.5 }}
      />
      {children}
    </li>
  );
}
