"use client";
import { Text } from "@/ui/atoms/Text";
import { Stat, StatGrid } from "@/ui/molecules/Stat";
import { ResultHeader } from "@/ui/molecules/ResultHeader";

import { useState } from "react";
import { v2 } from "@/content/setupV2";
import { weekPattern } from "@/domain/feedback";
import { symbolOf } from "@/domain/instruments";
import { defaultOwnRules } from "@/domain/ownRules";
import { nowIso, useApp } from "@/sim/store";
import { Hint } from "@/ui/molecules/Hint";
import { formatMoney } from "@/domain/money";
import { resultCurve } from "@/domain/performance";
import { weekSummary } from "@/sim/summary";
import type { Autopilot } from "@/sim/types";
import { Button } from "@/ui/atoms/Button";
import { IconCheck } from "@/ui/atoms/icons";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { Panel } from "@/ui/atoms/Panel";
import { SectionHeader } from "@/ui/molecules/Section";
import { ListGroup } from "@/ui/molecules/List";
import { TradeRow } from "@/ui/molecules/TradeRow";

const money = (n: number) => formatMoney(n, { sign: true });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** The Sunday summary: the week in one sentence, the honest numbers, what it kept to, what it skipped. */
export function WeekSheet({ a, open, onClose, onRules }: { a: Autopilot; open: boolean; onClose: () => void; onRules: () => void }) {
  const w = weekSummary(a);
  const name = a.identity.name;
  const m = a.mandate;
  const lowest = m.budget + Math.min(0, ...resultCurve(a.trades));
  const { dispatch } = useApp();
  const [answered, setAnswered] = useState<"added" | "later" | null>(null);
  // Once added, the rule is in place and the pattern no longer asks: keep the answer on screen instead.
  const [pattern] = useState(() => (w ? weekPattern(w.closed.flatMap((t) => t.notes ?? []), m.own ?? defaultOwnRules(m.goal)) : null));
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`${name}'s week`}
      footer={<SheetActions main={<Button onClick={onClose}>Keep these rules</Button>} out="Change rules" onOut={() => { onClose(); onRules(); }} />}
    >
      {!w ? (
        <Text variant="body" tone="default" className="text-center">No trades closed yet. The first summary comes after its first week.</Text>
      ) : (
        <>
          <Text variant="caption" tone="muted" className="text-center">{day(w.from)} – {day(w.to)} · after fees</Text>
          <ResultHeader className="mt-1" align="center" value={w.net} />
          <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">
            {w.worst ? `The worst, ${symbolOf(w.worst.instrument)} at ${money(w.worst.pnl)}, stopped where I planned.` : "No losing trade."}{" "}
            {w.skipped ? `I skipped ${w.skipped} setup${w.skipped > 1 ? "s" : ""} that didn't fit your rules.` : ""}
          </Text>

          <StatGrid cols={3} className="mt-4">
            <Stat kind="summary" label="Trades" value={w.closed.length} />
            <Stat kind="summary" label="Won" value={w.won} />
            <Stat kind="summary" label="Costs paid" value={formatMoney(w.costs)} />
          </StatGrid>

          <SectionHeader as="h3" className="mt-5">What it kept to</SectionHeader>
          <ul className="mt-2 space-y-2">
            {[
              [w.keptLimit, `${formatMoney(m.riskPerTrade, { cents: false })} limit on all ${w.closed.length} trades`],
              [lowest > m.floor, `Lowest balance ${formatMoney(lowest, { cents: false })}, above your ${formatMoney(m.floor, { cents: false })} stop level`],
              [true, "No new trades in the hour around big news"],
            ].map(([ok, t]) => (
              <Text as="li" variant="body" tone="default" key={String(t)} className="flex items-start gap-2">
                <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full ${ok ? "bg-ink-strong text-white" : "bg-primary text-white"}`}><IconCheck size={11} /></span>
                {t}
              </Text>
            ))}
          </ul>

          <Text variant="caption" tone="muted" leading="snug" className="mt-4">
            {[w.declined ? `You declined ${w.declined}` : null, w.expired ? `${w.expired} expired unanswered` : null, w.closedByYou ? `you closed ${w.closedByYou} yourself` : null]
              .filter(Boolean)
              .join(", ")
              .replace(/^./, (c) => c.toUpperCase()) || "You let it work: no declines, no trades closed by hand."}
            {w.expired ? `. If you often miss requests, set ${name} to only suggest.` : ""}
          </Text>

          {pattern && (
            <Panel tone="outline" className="mt-4">
              <Text variant="caption" tone="muted">From your notes</Text>
              <Text variant="body-lg" tone="strong" voice leading="snug" className="mt-1">
                You marked {pattern.count} exits this week as closed too early. Should I aim for at least twice the risk before taking profit?
              </Text>
              {answered === "added" ? (
                <Hint tone="success" className="mt-2">{v2.notes.added}</Hint>
              ) : answered === "later" ? (
                <Hint className="mt-2">{"Not now. I'll ask again if it keeps happening."}</Hint>
              ) : (
                <>
                  <Hint className="mt-2">{v2.notes.stricter}</Hint>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button size="md" variant="secondary" onClick={() => setAnswered("later")}>Not now</Button>
                    <Button
                      size="md"
                      variant="dark"
                      onClick={() => {
                        dispatch({ type: "addSuggestion", id: a.id, suggestion: pattern.suggestion, from: `${pattern.count} notes: closed too early`, at: nowIso() });
                        setAnswered("added");
                      }}
                    >
                      {v2.notes.add}
                    </Button>
                  </div>
                </>
              )}
            </Panel>
          )}

          <ListGroup as="ul" title="Its trades" className="mt-6">
            {w.closed.map((t) => (
              <li key={t.id}>
                <TradeRow market={symbolOf(t.instrument)} sub={day(t.closedAt!)} pnl={t.pnl} />
              </li>
            ))}
          </ListGroup>
        </>
      )}
    </Sheet>
  );
}
