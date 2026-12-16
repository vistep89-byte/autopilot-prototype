"use client";
import { Text } from "@/ui/atoms/Text";

import { MARGIN, nameOf, symbolOf } from "@/domain/instruments";
import { formatMoney } from "@/domain/money";
import { nowIso, useApp } from "@/sim/store";
import type { Autopilot, Incident } from "@/sim/types";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { IconClock, IconShield } from "@/ui/atoms/icons";
import { Hint } from "@/ui/molecules/Hint";
import { Button } from "@/ui/atoms/Button";
import { SectionHeader } from "@/ui/molecules/Section";
import { ListGroup, TextRow } from "@/ui/molecules/List";
import { Stat, StatGrid } from "@/ui/molecules/Stat";
import { Panel } from "@/ui/atoms/Panel";
import { Tag } from "@/ui/atoms/Tag";
import { BRAND } from "@/content/brand";

const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" });

/** Something went wrong, or nothing could be done: pinned to the top until the client has read it. */
export function IncidentCard({ a, onRules }: { a: Autopilot; onRules: () => void }) {
  const { dispatch } = useApp();
  const inc = a.incident;
  if (!inc) return null;
  const ack = () => dispatch({ type: "ackIncident", id: a.id, at: nowIso() });
  return (
    <Panel as="section" tone={inc.kind === "margin" ? "alert" : "raised"} pad="none" aria-label="Needs your attention" className="overflow-hidden animate-[rise-in_350ms_ease-out]">
      <div className="p-4">
        <div className="flex items-center gap-2.5">
          <AutopilotAvatar avatar={a.identity.avatar} size={32} />
          <Text variant="caption" tone="muted" className="flex-1">{time(inc.at)}</Text>
          <KindTag inc={inc} />
        </div>
        {inc.kind === "cantAct" && <CantAct inc={inc} limit={a.mandate.riskPerTrade} />}
        {inc.kind === "rejected" && <Rejected inc={inc} />}
        {inc.kind === "margin" && <Margin inc={inc} a={a} />}
        {inc.kind === "marketClosed" && <MarketClosed inc={inc} a={a} />}
        {inc.kind === "partialFill" && <PartialFill inc={inc} a={a} />}
        {inc.kind === "offline" && <Offline inc={inc} a={a} />}
        {inc.kind === "modelUpdate" && <ModelUpdate inc={inc} a={a} />}
      </div>

      <div className="grid grid-cols-2 gap-2 px-4 pb-4">
        {inc.kind === "cantAct" && (
          <>
            <Btn onClick={onRules}>Review rules</Btn>
            <Btn primary onClick={ack}>Keep waiting</Btn>
          </>
        )}
        {(inc.kind === "rejected" || inc.kind === "marketClosed" || inc.kind === "partialFill" || inc.kind === "offline" || inc.kind === "modelUpdate") && <Btn primary wide onClick={ack}>Got it</Btn>}
        {inc.kind === "margin" && (
          <>
            {/* Stacked: "Close all and pause" doesn't fit half a card on one line. */}
            <Btn primary wide onClick={ack}>Keep the rest</Btn>
            <Btn wide onClick={() => dispatch({ type: "closeAll", id: a.id, at: nowIso() })}>Close all and pause</Btn>
          </>
        )}
      </div>
    </Panel>
  );
}

function KindTag({ inc }: { inc: Incident }) {
  const LABEL: Record<Incident["kind"], string> = {
    margin: "Margin low",
    rejected: "Order rejected",
    cantAct: "No trades",
    marketClosed: "Market closed",
    partialFill: "Part filled",
    offline: "Offline",
    modelUpdate: "Updated",
  };
  const label = LABEL[inc.kind];
  return <Tag size="md" tone={inc.kind === "margin" || inc.kind === "offline" ? "warn" : "neutral"}>{label}</Tag>;
}

function CantAct({ inc, limit }: { inc: Extract<Incident, { kind: "cantAct" }>; limit: number }) {
  const over = inc.skipped.filter((k) => (k.needed ?? 0) > limit).map((k) => k.needed!);
  const blocked = inc.skipped.find((k) => (k.needed ?? 0) > limit);
  const range = over.length > 1 && Math.min(...over) !== Math.max(...over) ? `€${Math.min(...over)}–€${Math.max(...over)}` : `€${over[0]}`;
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">No trade for {inc.days} days. Nothing fit your limits, so I waited.</Text>
      <ListGroup as="ul" tone="sunken" className="mt-3">
        {inc.skipped.map((k) => (
          <li key={k.id}>
            <TextRow
              label={`${k.side === "buy" ? "Buy" : "Sell"} ${symbolOf(k.instrument)}`}
              sub={k.reason}
              action={
                k.needed !== undefined ? (
                  <Text as="span" variant="caption" tone="default" numeric>
                    needed <Text as="span" tone="loss">{formatMoney(k.needed, { cents: false })}</Text>
                  </Text>
                ) : (
                  <Text as="span" variant="caption" tone="muted">{time(k.at)}</Text>
                )
              }
            />
          </li>
        ))}
      </ListGroup>
      {blocked && (
        <Text variant="caption" tone="muted" leading="snug" className="mt-3 flex items-start gap-2">
          <IconClock size={16} className="mt-px shrink-0" />
          {nameOf(blocked.instrument)} needed {range}, your limit is €{limit}. Raising it starts in 24 hours.
        </Text>
      )}
    </>
  );
}

function Rejected({ inc }: { inc: Extract<Incident, { kind: "rejected" }> }) {
  const sym = symbolOf(inc.instrument);
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">The {sym} order didn&apos;t go through. Nothing was bought, nothing was lost.</Text>
      <Text variant="body" tone="default" leading="snug" className="mt-2">{inc.reason}</Text>
      <StatGrid cols={3} className="mt-3">
        <Stat label="Opened" value="Nothing" />
        <Stat label="Cost" value="€0" />
        <Stat label="Retry" value="No" />
      </StatGrid>
    </>
  );
}

function Margin({ inc, a }: { inc: Extract<Incident, { kind: "margin" }>; a: Autopilot }) {
  const closed = a.trades.find((t) => t.id === inc.closedTradeId);
  const openNow = a.trades.filter((t) => !t.closedAt);
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">
        Margin level fell to {inc.levelBefore}%. I closed {closed ? symbolOf(closed.instrument) : "a trade"} to bring it back to {inc.levelAfter}%.
      </Text>
      <Text variant="body" tone="default" leading="snug" className="mt-2">{inc.cause}</Text>

      <MarginScale before={inc.levelBefore} after={inc.levelAfter} />

      <Hint tone="warn" size="body" className="mt-4">{inc.change}</Hint>
      <Hint icon={<IconShield size={16} />} className="mt-2">
        {openNow.length ? `${openNow.map((t) => symbolOf(t.instrument)).join(", ")} stays open with its stop. ` : ""}You never owe more than this account.
      </Hint>
    </>
  );
}

/** Margin level = equity ÷ margin in use. The broker (EU retail): margin call at 100%, closes trades from 50%. Autopilot acts at 150%. */
function MarginScale({ before, after }: { before: number; after: number }) {
  const MAX = 300;
  const x = (v: number) => `${(Math.min(v, MAX) / MAX) * 100}%`;
  const legend = [
    { v: MARGIN.stopOut, label: `${BRAND} closes trades`, dot: "bg-loss" },
    { v: MARGIN.call, label: "Margin call", dot: "bg-warn" },
    { v: MARGIN.autopilotFloor, label: "Autopilot steps in", dot: "bg-ink-strong" },
  ];
  return (
    <figure className="mt-4 rounded-tile bg-surface-sunken p-3" aria-label={`Margin level was ${before}%, now ${after}%`}>
      <Text as="figcaption" variant="caption" numeric className="flex justify-between">
        <Text as="span" tone="muted">Margin level</Text>
        <span><Text as="span" tone="warn">{before}%</Text> <Text as="span" tone="muted">→</Text> <Text as="span" tone="strong">{after}%</Text></span>
      </Text>
      <div className="relative mt-3 h-2 rounded-full bg-[linear-gradient(90deg,var(--ap-loss)_0_16.7%,var(--ap-warning)_16.7%_33.3%,#f3d9b0_33.3%_50%,#d9d9d9_50%)]">
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-warn" style={{ left: x(before) }} title={`Was ${before}%`} />
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink-strong ring-2 ring-white" style={{ left: x(after) }} title={`Now ${after}%`} />
      </div>
      <Text as="div" variant="micro" tone="muted" numeric className="relative mt-1 h-4">
        {[MARGIN.stopOut, MARGIN.call, MARGIN.autopilotFloor].map((v) => (
          <span key={v} className="absolute -translate-x-1/2" style={{ left: x(v) }}>{v}%</span>
        ))}
        <span className="absolute right-0">{MAX}%+</span>
      </Text>
      <Text as="ul" variant="caption" tone="default" className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {legend.map((l) => (
          <li key={l.v} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${l.dot}`} /> {l.label}
          </li>
        ))}
      </Text>
    </figure>
  );
}

function MarketClosed({ inc, a }: { inc: Extract<Incident, { kind: "marketClosed" }>; a: Autopilot }) {
  const open = a.trades.filter((t) => !t.closedAt);
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">Forex is closed until {inc.opensAt}. I&apos;ll close {open.map((t) => symbolOf(t.instrument)).join(", ")} at the first price.</Text>
      <StatGrid cols={3} className="mt-3">
        <Stat label="Opens" value={inc.opensAt.replace("Sunday", "Sun")} />
        <Stat label="Open trades" value={String(open.length)} />
        <Stat label="New trades" value="None" />
      </StatGrid>
      <Text variant="caption" tone="default" leading="snug" className="mt-3 rounded-tile bg-surface-sunken px-3 py-2.5">
        If prices open past the stop, the close can cost more than the limit.
      </Text>
    </>
  );
}

function PartialFill({ inc, a }: { inc: Extract<Incident, { kind: "partialFill" }>; a: Autopilot }) {
  const t = a.trades.find((x) => x.id === inc.tradeId);
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">
        Only {inc.filled.toFixed(2)} of {inc.asked.toFixed(2)} lot filled at your price. I kept that part.
      </Text>
      <StatGrid cols={3} className="mt-3">
        <Stat label="Asked" value={`${inc.asked.toFixed(2)} lot`} />
        <Stat label="Filled" value={`${inc.filled.toFixed(2)} lot`} />
        <Stat label="At risk" value={t ? formatMoney(t.why.atRisk) : "—"} />
      </StatGrid>
      <Text variant="caption" tone="muted" leading="snug" className="mt-3">Same stop and target, on a smaller trade.</Text>
    </>
  );
}

function Offline({ inc, a }: { inc: Extract<Incident, { kind: "offline" }>; a: Autopilot }) {
  const open = a.trades.filter((t) => !t.closedAt);
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">Since {inc.since} I can&apos;t reach MetaTrader 5, so I&apos;m opening nothing.</Text>
      <StatGrid cols={3} className="mt-3">
        <Stat label="New trades" value="None" />
        <Stat label="Stops" value={open.length ? "Working" : "No trades"} />
        <Stat label="Retrying" value="Every 30 s" />
      </StatGrid>
      <Text variant="caption" tone="muted" leading="snug" className="mt-3">You can still close trades in MetaTrader 5.</Text>
    </>
  );
}

function ModelUpdate({ inc, a }: { inc: Extract<Incident, { kind: "modelUpdate" }>; a: Autopilot }) {
  const asks = a.mandate.autonomy !== "mandate";
  return (
    <>
      <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">{BRAND} updated me to version {inc.to}. Your rules are exactly the same.</Text>
      <SectionHeader as="h3" className="mt-3">What&apos;s different</SectionHeader>
      <ul className="mt-1.5 space-y-1.5">
        {inc.changes.map((c) => (
          <Text as="li" variant="body" tone="default" leading="snug" key={c} className="flex gap-2">
            <span aria-hidden className="mt-[7px] size-1.5 shrink-0 rounded-full bg-ink-strong" />
            {c}
          </Text>
        ))}
      </ul>
      <Text variant="caption" tone="muted" leading="snug" className="mt-3">
        {asks ? "You still OK every trade." : `It asks before its next ${inc.askFor} trades, to be safe.`}
      </Text>
    </>
  );
}

function Btn({ children, onClick, primary, wide }: { children: React.ReactNode; onClick: () => void; primary?: boolean; wide?: boolean }) {
  return (
    <Button size="md" variant={primary ? "primary" : "secondary"} onClick={onClick} className={wide ? "col-span-2" : ""}>
      {children}
    </Button>
  );
}
