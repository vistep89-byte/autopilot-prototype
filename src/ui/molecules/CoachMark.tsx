"use client";
import { Text } from "@/ui/atoms/Text";

import Link from "next/link";
import { copy } from "@/content/copy";
import { useApp } from "@/sim/store";
import { IconClose } from "@/ui/atoms/icons";

/** Points at the new tab once, on first visit. No modal: the app stays usable. Tap to open, ✕ to dismiss. */
export function CoachMark() {
  const { state, dispatch, ready } = useApp();
  if (!ready || state.seenCoachMark || state.seenAutopilotTab) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[calc(var(--tabbar-h)+max(var(--safe-bottom),10px)+6px)] z-30 flex justify-center px-6">
      <div className="pointer-events-auto relative flex w-full max-w-[285px] items-start rounded-2xl bg-ink-strong text-white shadow-[0_12px_32px_rgba(0,0,0,.28)] animate-[rise-in_400ms_cubic-bezier(.2,.8,.2,1)_300ms_both]">
        <Link href="/autopilot" className="flex-1 py-3 pl-4 pr-1">
          <Text as="span" variant="body" weight="semibold" className="block">{copy.coachMark.title}</Text>
          <Text as="span" variant="body" leading="snug" className="mt-0.5 block text-white/80">{copy.coachMark.body}</Text>
        </Link>
        <button
          type="button"
          aria-label={copy.coachMark.close}
          onClick={() => dispatch({ type: "dismissCoachMark" })}
          className="grid size-11 shrink-0 place-items-center text-white/70 active:text-white"
        >
          <IconClose size={18} />
        </button>
        <span aria-hidden className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 bg-ink-strong" />
      </div>
    </div>
  );
}
