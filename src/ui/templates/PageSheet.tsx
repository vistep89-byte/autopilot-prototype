"use client";
import type { ReactNode, Ref } from "react";
import { Text } from "@/ui/atoms/Text";
import { ScreenFooter } from "./FlowScreen";
import { useContentBelow, useStatusBarTint } from "./edges";

/**
 * PageSheet — iOS's page sheet: a task inside a flow that slides up over it, with the flow pushed back behind.
 * The title bar has the title in the middle and Done on the right; nothing of the flow's own chrome shows
 * (no back, no ✕, no step bar). Used for "Your own rules" inside setup.
 */
export function PageSheet({
  title,
  done,
  footer,
  children,
  scrollRef,
}: {
  title: string;
  /** The Done button (a TextButton size="nav"). */
  done: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  scrollRef?: Ref<HTMLDivElement>;
}) {
  const [body, below] = useContentBelow(scrollRef);
  // The flow is pushed back onto black, and so is the status bar.
  useStatusBarTint(true, "#0b0b0b");
  return (
    <div data-page-sheet className="flex min-h-0 flex-1 flex-col bg-sheet-backdrop pt-[var(--safe-top)]">
      <div aria-hidden className="mx-4 mt-1.5 h-2.5 shrink-0 rounded-t-sheet-edge bg-sheet-edge" />
      <div role="dialog" aria-modal="true" aria-label={title} className="flex min-h-0 flex-1 flex-col rounded-t-sheet bg-surface animate-[sheet-in_320ms_cubic-bezier(.32,.72,0,1)]">
        <header className="grid h-14 shrink-0 grid-cols-[5rem_1fr_5rem] items-center px-2">
          <span />
          <Text as="h1" variant="body-lg" tone="strong" weight="semibold" className="truncate text-center">{title}</Text>
          <div className="justify-self-end">{done}</div>
        </header>
        <div ref={body} className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-1">
          {children}
        </div>
        {footer && <ScreenFooter edge={below}>{footer}</ScreenFooter>}
      </div>
    </div>
  );
}
