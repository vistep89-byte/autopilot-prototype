"use client";

import { useRef, useState, type ReactNode } from "react";
import { DemoController } from "@/features/demo/DemoController";

/**
 * Wraps the client's name in the home header, exactly like the broker's app (no logo there).
 * Long-press (or double-click on desktop) opens the demo controller: a reviewer shortcut, invisible otherwise.
 */
export function DemoTrigger({ children, label }: { children: ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  return (
    <>
      <button
        type="button"
        aria-label={label}
        onPointerDown={() => { clear(); timer.current = setTimeout(() => { navigator.vibrate?.(15); setOpen(true); }, 600); }}
        onPointerUp={clear}
        onPointerLeave={clear}
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={() => setOpen(true)}
        className="flex min-h-11 touch-none select-none items-center px-2 text-left [-webkit-touch-callout:none]"
      >
        {children}
      </button>
      <DemoController open={open} onClose={() => setOpen(false)} />
    </>
  );
}
