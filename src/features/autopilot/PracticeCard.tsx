"use client";
import { Text } from "@/ui/atoms/Text";

import { PRACTICE_DAYS } from "@/domain/mandate";
import type { Autopilot } from "@/sim/types";
import { Button } from "@/ui/atoms/Button";
import { IconCheck } from "@/ui/atoms/icons";
import { Panel } from "@/ui/atoms/Panel";

/** Practice run: what the client is looking for before trusting it with real money. */
export function PracticeCard({ a, days, onGoLive }: { a: Autopilot; days: number; onGoLive: () => void }) {
  const done = days >= PRACTICE_DAYS;
  const ready = new Date(Date.parse(a.createdAt) + PRACTICE_DAYS * 86_400_000);
  const checks: [boolean, string][] = [
    // Nothing is claimed before there is a trade to back it.
    [a.trades.length > 0 && a.trades.every((t) => t.pnl >= -a.mandate.riskPerTrade - 0.5), a.trades.length ? "Stayed within your limits on every trade" : "Stays within your limits: checked from its first trade"],
    [a.trades.length > 0, a.trades.length ? "Explained every trade, before and after" : "Explains every trade: you'll see it on the first one"],
  ];
  return (
    <Panel as="section" tone="outline">
      <Text variant="headline" tone="strong">{done ? `${a.identity.name} is ready for real money` : `Practising: day ${days} of ${PRACTICE_DAYS}`}</Text>
      <div className="mt-2.5 flex gap-1" aria-hidden>
        {Array.from({ length: PRACTICE_DAYS }, (_, i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i < Math.min(days, PRACTICE_DAYS) ? "bg-ink-strong" : "bg-surface-muted"}`} />
        ))}
      </div>
      <ul className="mt-3 space-y-1.5">
        {checks.map(([ok, t]) => (
          <Text as="li" variant="body" leading="snug" key={t} className="flex items-start gap-2">
            <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${ok ? "bg-ink-strong text-white" : "bg-surface-muted"}`}>{ok && <IconCheck size={11} />}</span>
            <span className={ok ? "text-ink" : "text-ink-muted"}>{t}</span>
          </Text>
        ))}
      </ul>
      <div className="mt-4">
        {done ? (
          <Button onClick={onGoLive} arrow>Move to real money</Button>
        ) : (
          <Text variant="caption" tone="muted" leading="snug">
            On {ready.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} you decide: real money, practice or stop.
          </Text>
        )}
      </div>
    </Panel>
  );
}
