"use client";
import { Money } from "@/ui/atoms/Money";
import { Text } from "@/ui/atoms/Text";

import { useState } from "react";
import { symbolOf } from "@/domain/instruments";
import { formatMoney } from "@/domain/money";
import { Notice } from "@/ui/molecules/Notice";
import type { Trade, WhyCard } from "@/sim/types";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { Panel } from "@/ui/atoms/Panel";
import { Button } from "@/ui/atoms/Button";
import { TradeNotes } from "./TradeNotes";
import { PriceLadder, type LadderRow } from "@/ui/molecules/PriceLadder";
import { TimelineItem } from "@/ui/molecules/Timeline";
import { SectionHeader } from "@/ui/molecules/Section";
import { InfoRow, ListGroup } from "@/ui/molecules/List";
import { formatPrice } from "@/domain/pricing";
import { EXIT_LABEL, resultAt, tradeStory } from "@/sim/tradeMath";

/** The reasoning view: what, why, money at risk, exit plan, what would prove it wrong, receipt. */
export function WhySheet({
  open,
  onClose,
  why,
  trade,
  name,
  onCloseTrade,
  apId,
}: {
  open: boolean;
  onClose: () => void;
  why?: WhyCard;
  trade?: Trade;
  name: string;
  /** Override: the client closes this one open trade by hand. */
  onCloseTrade?: () => void;
  /** With it, the client can leave a note on the trade (TradeNotes). */
  apId?: string;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!why) return null;
  // The stop is in the exit plan; "what would prove me wrong" says it once more, so it stays on the request card only.
  const rows: [string, string][] = [
    ["At risk", `${formatMoney(why.atRisk)} if the stop is hit`],
    ["Exit plan", why.exitPlan],
  ];
  return (
    <Sheet open={open} onClose={onClose} title={why.what} footer={<SheetActions out="Done" onOut={onClose} />}>
      <Text variant="headline" tone="strong" voice leading="snug">{why.why}</Text>
      <ListGroup className="mt-4">
        {rows.map(([k, v]) => <InfoRow key={k} label={k} value={v} stacked />)}
      </ListGroup>
      {trade && (
        <>
          <SectionHeader className="mt-6">{trade.closedAt ? "How it ended" : "Where it is now"}</SectionHeader>
          <Panel tone="outline" pad="none" className="mt-2 px-4 py-1.5">
            <PriceLadder rows={ladder(trade)} />
          </Panel>
          <SectionHeader className="mt-6">What happened</SectionHeader>
          <ol className="mt-2 space-y-3">
            {tradeStory(trade, name).map((e, i, all) => (
              <TimelineItem key={i} dot={e.now ? "next" : "muted"} last={i === all.length - 1} y={10.5} gap={12}>
                {e.at && <Text as="span" variant="caption" tone="muted" numeric className="block">{when(e.at)}</Text>}
                <Text variant="body" tone="strong" leading="snug">{e.text}</Text>
              </TimelineItem>
            ))}
          </ol>
        </>
      )}
      {trade && !trade.closedAt && onCloseTrade && (
        <Panel tone="outline" className="mt-3">
          {confirming ? (
            <>
              <Text variant="body" tone="default" leading="snug">
                Close {symbolOf(trade.instrument)} at about {formatMoney(trade.pnl, { sign: true })}? The final price can differ a little. {name} won&apos;t reopen it.
              </Text>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="md" variant="secondary" onClick={() => setConfirming(false)}>Keep it open</Button>
                <Button size="md" onClick={() => { setConfirming(false); onCloseTrade(); }}>Close now</Button>
              </div>
            </>
          ) : (
            <Button size="md" variant="secondary" onClick={() => setConfirming(true)}>
              Close this trade now
            </Button>
          )}
        </Panel>
      )}
      {trade?.closedAt && (
        <ListGroup className="mt-3">
          {resultLines(trade).map(([k, v, total]) => (
            <InfoRow key={k} label={k} emphasis={total} value={<Money value={v} variant="body" tone={total ? "result" : "inherit"} weight={total ? "semibold" : undefined} />} />
          ))}
        </ListGroup>
      )}
      {trade?.review && (
        <Notice tone="warn" title="What changes" className="mt-3">
          <Text variant="body-lg" tone="strong" voice leading="snug">{trade.review}</Text>
        </Notice>
      )}
      {why.receipt && (
        <ListGroup title="Receipt" className="mt-6">
          <InfoRow label="Signal price" value={why.receipt.signal} />
          <InfoRow label="Filled at" value={why.receipt.fill} />
          <InfoRow label="Slippage" value={formatMoney(why.receipt.slippage)} />
          <InfoRow label="Order" value={why.receipt.orderId} />
        </ListGroup>
      )}
      {trade && apId && <TradeNotes apId={apId} tradeId={trade.id} name={name} />}
    </Sheet>
  );
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** The trade's prices, winning side on top. Prices that are the same (a stop moved to the entry, a target hit) share a row. */
function ladder(t: Trade): LadderRow[] {
  const p = (n: number) => formatPrice(t.instrument, n);
  const dir = t.side === "buy" ? 1 : -1;
  const moved = t.stop !== t.firstStop;
  const points: (LadderRow & { at: number })[] = [
    { at: t.target, label: "Target", price: p(t.target), money: resultAt(t, t.target) },
    { at: t.entry, label: "Entry", price: p(t.entry), entry: true },
    // An unmoved stop shows what the plan said it risks, to the cent.
    { at: t.stop, label: "Stop", price: p(t.stop), money: moved ? resultAt(t, t.stop) : -t.why.atRisk, note: moved ? `Moved from ${p(t.firstStop)}` : undefined },
  ];
  const markAt = t.exit?.price ?? t.mark;
  if (markAt !== undefined) points.push({ at: markAt, label: t.exit ? "Closed" : "Now", note: t.exit ? EXIT_LABEL[t.exit.reason] : undefined, price: p(markAt), money: t.pnl, mark: true });
  const rows: (LadderRow & { at: number })[] = [];
  for (const x of points.sort((a, b) => (b.at - a.at) * dir)) {
    const same = rows.find((r) => r.at === x.at);
    if (!same) {
      rows.push(x);
      continue;
    }
    // A price the trade closed at (or is at now) keeps the other row's name, with "Closed here" under it.
    const here = t.exit ? "Closed here" : "The price now";
    const [base, mark] = x.mark ? [same, x] : same.mark ? [x, same] : [same, undefined];
    rows[rows.indexOf(same)] = mark
      ? { ...base, note: base.note ? `${here}. ${base.note}` : here, money: mark.money, mark: true }
      : { ...same, label: `${same.label} and ${x.label.toLowerCase()}`, entry: same.entry || x.entry, money: same.money ?? x.money, note: same.note ?? x.note };
  }
  return rows;
}

/** Closed trade: the price move, costs and overnight, adding up to the result. */
function resultLines(t: Trade): [string, number, boolean?][] {
  const move = Math.round((t.pnl + t.costs - t.swap) * 100) / 100;
  return [
    ["Price move", move],
    ["Commission and spread", -t.costs],
    ...(t.swap ? ([["Overnight", t.swap]] as [string, number][]) : []),
    [t.closedBy === "you" ? "Closed by you, after fees" : "Result, after fees", t.pnl, true],
  ];
}
