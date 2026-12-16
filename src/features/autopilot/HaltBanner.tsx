"use client";
import { Text } from "@/ui/atoms/Text";

import { useApp } from "@/sim/store";
import { IconRisk } from "@/ui/atoms/icons";
import { BRAND } from "@/content/brand";

/** The broker's own pause, above everything: why, what still works, when it's checked again. */
export function HaltBanner({ compact }: { compact?: boolean }) {
  const { state } = useApp();
  const h = state.halt;
  if (!h) return null;
  const since = new Date(h.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return (
    <section role="alert" className="rounded-card bg-ink-strong p-4 text-white">
      <Text variant="body-lg" weight="semibold" className="flex items-center gap-2">
        {/* ds-allow: the broker's own halt is the one dark banner, above every Autopilot */}
        <IconRisk size={18} /> {BRAND} paused all Autopilots
      </Text>
      <Text variant="body" leading="snug" className="mt-1 text-white/85">
        Since {since}. {h.reason}
      </Text>
      {!compact && (
        <Text variant="body" leading="snug" className="mt-3">Open trades keep their stops. You can still close a trade or stop an Autopilot.</Text>
      )}
      <Text variant="caption" className="mt-3 text-white/70">Next check at {h.nextCheck}.</Text>
    </section>
  );
}
