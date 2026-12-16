"use client";
import type { ReactNode, Ref } from "react";
import { useContentBelow } from "./edges";

/**
 * FlowScreen — a full-screen task with no tab bar: setting up an Autopilot, a design-system page.
 * Top to bottom: the NavBar, an optional progress row, the one scrolling body, and an optional footer that
 * holds the screen's single main action above the home indicator.
 */
export function FlowScreen({
  nav,
  progress,
  footer,
  children,
  scrollRef,
  bodyClassName = "pt-5 pb-6",
}: {
  nav: ReactNode;
  progress?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  scrollRef?: Ref<HTMLDivElement>;
  /** Vertical padding of the body; the side margin is always 20 pt. */
  bodyClassName?: string;
}) {
  const [body, below] = useContentBelow(scrollRef);
  return (
    <div className="flex min-h-0 flex-1 flex-col pt-[var(--safe-top)]">
      {nav}
      {progress && <div className="pt-2">{progress}</div>}
      <div ref={body} className={`no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 ${bodyClassName}`}>
        {children}
      </div>
      {footer && <ScreenFooter edge={below}>{footer}</ScreenFooter>}
    </div>
  );
}

/**
 * ScreenFooter — every bar of actions at the bottom of a screen or sheet, so the space around them is the same everywhere.
 * 12 px above the actions. Under them: 12 px when the tab bar follows (it keeps clear of the home indicator itself),
 * or --bar-bottom (the home indicator's inset, at least 16 px) when nothing does.
 *
 * over    "home" (flows, sheets) or "tabs" (a tab screen's own actions, just above the tab bar).
 * edge    a hairline on top while content runs on under it, as iOS draws toolbars.
 * fade    instead of a hairline, the content fades out under it (the intro pages).
 * sticky  pinned to the bottom of its scroller, rather than the last row of a flex column.
 */
export function ScreenFooter({
  children,
  edge,
  over = "home",
  fade,
  sticky,
  className = "",
}: {
  children: ReactNode;
  edge?: boolean;
  over?: "home" | "tabs";
  fade?: boolean;
  sticky?: boolean;
  className?: string;
}) {
  const place = sticky ? "sticky bottom-0 z-10" : "shrink-0";
  const ground = fade ? "bg-gradient-to-t from-surface from-70% to-transparent pt-6" : `border-t bg-surface pt-3 ${edge ? "border-hairline" : "border-transparent"}`;
  const under = over === "tabs" ? "pb-3" : "pb-[var(--bar-bottom)]";
  return <footer className={`${place} ${ground} ${under} px-5 ${className}`}>{children}</footer>;
}
