import type { ReactNode } from "react";
import { Text } from "@/ui/atoms/Text";

/**
 * StatusBadge — how an Autopilot is right now, with a dot: live (green), held (amber), off (grey).
 * The words come from the caller ("Trading · Real money", "Paused by the broker").
 */
export function StatusBadge({ state, children }: { state: "live" | "held" | "off"; children: ReactNode }) {
  const dot = state === "live" ? "bg-live-dot" : state === "held" ? "bg-warn" : "bg-ink-muted";
  return (
    <Text as="span" variant="micro" weight="medium" tone="default" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-surface-sunken px-2 py-0.5">
      <span className={`size-1.5 rounded-full ${dot}`} aria-hidden />
      {children}
    </Text>
  );
}
