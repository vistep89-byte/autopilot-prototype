"use client";
import { Text } from "@/ui/atoms/Text";
import { Button } from "@/ui/atoms/Button";

import { useEffect, type ReactNode } from "react";
import { DIMMED_WHITE, useContentBelow, useStatusBarTint } from "@/ui/templates/edges";

/** iOS-style bottom sheet. Rendered inside the device frame (it's the containing block). */
export function Sheet({
  open,
  onClose,
  title,
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** The sheet's actions, pinned to its bottom edge so they never scroll away: always a <SheetActions>. */
  footer?: ReactNode;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  const [scroller, below] = useContentBelow<HTMLDivElement>();
  useStatusBarTint(open, DIMMED_WHITE);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="absolute inset-0 bg-black/40 animate-[fade-in_200ms_ease-out]" onClick={onClose} />
      <div ref={scroller} className={`relative max-h-[88%] overflow-y-auto rounded-t-sheet bg-surface px-5 pt-2 ${footer ? "pb-0" : "pb-[calc(20px+var(--safe-bottom))]"} animate-[sheet-in_320ms_cubic-bezier(.32,.72,0,1)]`}>
        <div className="mx-auto mb-3 h-[5px] w-9 rounded-full bg-[#d6d6d6]" />
        {title && <Text as="h2" variant="body-lg" tone="strong" weight="semibold" className="mb-4 text-center">{title}</Text>}
        {children}
        {footer && <div className={`sticky -bottom-[calc(20px+var(--safe-bottom))] -mx-5 mt-5 bg-surface px-5 pb-[calc(20px+var(--safe-bottom))] pt-3 ${below ? "shadow-[0_-1px_0_var(--ap-hairline)]" : ""}`}>{footer}</div>}
      </div>
    </div>
  );
}

/**
 * SheetActions — how every sheet ends, so no sheet invents its own.
 *
 * main  the one action, full width, 56 px: a primary <Button> (red), a danger-outline one when it
 *       stops something, or a <HoldButton> when it hands over real money.
 * out   the way out, always there, full width under it: "Cancel", or words that say what stays
 *       ("Keep it running"). Text only when there is a main action; a grey "Done" when there is none.
 * also  rare: a second way to end it, as text between the two ("Discard and exit").
 */
export function SheetActions({ main, also, out, onOut }: { main?: ReactNode; also?: { label: string; onClick: () => void }; out: string; onOut: () => void }) {
  return (
    <div className="space-y-1">
      {main}
      {also && (
        <Button variant="ghost" onClick={also.onClick}>
          {also.label}
        </Button>
      )}
      <Button variant={main ? "ghost" : "secondary"} onClick={onOut}>
        {out}
      </Button>
    </div>
  );
}
