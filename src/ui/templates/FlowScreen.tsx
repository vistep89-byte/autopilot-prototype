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

/** The bar at the bottom of a flow or page sheet: the main action, clear of the home indicator.
 *  A hairline on top only while content runs on under it (`edge`), as iOS draws toolbars. */
export function ScreenFooter({ children, edge }: { children: ReactNode; edge?: boolean }) {
  return <footer className={`shrink-0 border-t bg-surface px-5 pb-[max(var(--safe-bottom),16px)] pt-3 ${edge ? "border-hairline" : "border-transparent"}`}>{children}</footer>;
}
