import { Text } from "@/ui/atoms/Text";
import type { ReactNode } from "react";

/**
 * Phone: the app fills the screen.
 * Desktop: the same app inside a 390×844 phone, so reviewers judge it at real size.
 * `transform` makes the frame the containing block for fixed overlays (sheets, coach marks).
 */
export function DeviceFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh w-full sm:flex sm:items-center sm:justify-center sm:py-8">
      <div
        className="relative isolate mx-auto flex h-dvh w-full flex-col overflow-hidden bg-surface [transform:translateZ(0)] sm:h-[844px] sm:max-h-[calc(100dvh-4rem)] sm:w-[390px] sm:rounded-[48px] sm:shadow-[0_0_0_10px_#140207,0_0_0_11px_#5b1a2b,0_40px_120px_rgba(0,0,0,.55)]"
        data-device
      >
        <FakeStatusBar />
        <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}

/** Drawn inside the desktop frame and in review exports (html.shot); a real phone draws its own. */
function FakeStatusBar() {
  return (
    <Text as="div" variant="body" tone="strong" weight="semibold" data-statusbar className="hidden [.shot_&]:flex h-[47px] shrink-0 items-end justify-between px-8 pb-1.5 sm:flex">
      <Text as="span" numeric>9:41</Text>
      <span className="flex items-center gap-1.5" aria-hidden>
        <svg width="18" height="11" viewBox="0 0 18 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="5" y="5" width="3" height="6" rx=".8"/><rect x="10" y="2.5" width="3" height="8.5" rx=".8"/><rect x="15" y="0" width="3" height="11" rx=".8"/></svg>
        <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor"><path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.2-1.2A10.2 10.2 0 0 0 8 .5C5.3.5 2.7 1.5.8 3.4L2 4.6a8.5 8.5 0 0 1 6-2.4Zm0 3.3c1.4 0 2.6.5 3.6 1.4l1.2-1.2A6.8 6.8 0 0 0 8 3.8c-1.8 0-3.5.7-4.8 1.9l1.2 1.2c1-.9 2.2-1.4 3.6-1.4Zm0 3.3c.5 0 1 .2 1.3.6L8 10.7 6.7 9.4c.3-.4.8-.6 1.3-.6Z"/></svg>
        <svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3.2" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor"/><path d="M24 4v4c.8-.3 1.3-1.1 1.3-2S24.8 4.3 24 4Z" fill="currentColor" opacity=".45"/></svg>
      </span>
    </Text>
  );
}
