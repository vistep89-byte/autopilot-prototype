"use client";
import { Text } from "@/ui/atoms/Text";

import { formatMoney } from "@/domain/money";
import { nowIso, useApp } from "@/sim/store";
import { awaySummary } from "@/sim/summary";
import type { Autopilot } from "@/sim/types";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { Button } from "@/ui/atoms/Button";
import { Panel } from "@/ui/atoms/Panel";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" });

/** First thing after a few days away: what it did, in its own words, before the rest of the page. */
export function AwayCard({ a, onWeek }: { a: Autopilot; onWeek: () => void }) {
  const { dispatch } = useApp();
  const w = awaySummary(a);
  if (!w) return null;
  const parts = [
    w.closed.length ? `closed ${w.closed.length} trade${w.closed.length > 1 ? "s" : ""}, ${formatMoney(w.net, { sign: true })} after fees` : null,
    w.opened ? `opened ${w.opened} new` : null,
    w.expired ? `let ${w.expired} idea expire` : null,
  ].filter(Boolean);
  return (
    <Panel as="section" tone="outline" className="animate-[rise-in_400ms_ease-out]" aria-label="While you were away">
      <div className="flex items-center gap-2.5">
        <AutopilotAvatar avatar={a.identity.avatar} size={28} />
        <Text variant="caption" tone="muted">While you were away</Text>
      </div>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">
        I {parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0]}.
      </Text>
      <ol className="mt-3 space-y-2">
        {w.items.slice(0, 4).map((f) => (
          <Text as="li" variant="body" leading="snug" key={f.id} className="flex gap-3">
            <Text as="span" tone="muted" numeric className="w-[74px] shrink-0">{when(f.at)}</Text>
            <Text as="span" tone="default">{f.text}</Text>
          </Text>
        ))}
      </ol>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Button variant="secondary" size="md" onClick={onWeek}>Its week</Button>
        <Button size="md" onClick={() => dispatch({ type: "markSeen", id: a.id, at: nowIso() })}>Got it</Button>
      </div>
    </Panel>
  );
}
