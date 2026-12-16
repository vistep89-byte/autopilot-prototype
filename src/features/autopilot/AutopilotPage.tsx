"use client";

import { useState } from "react";
import { copy } from "@/content/copy";
import { ACCOUNT_TYPES, symbolOf } from "@/domain/instruments";
import { formatMoney } from "@/domain/money";
import { AUTONOMY_LABEL } from "@/domain/mandate";
import { byMarket, changeSince, netResult, resultSeries, winRate, worstDrawdown, resultCurve } from "@/domain/performance";
import { describePending } from "@/sim/describe";
import { nowIso, useApp } from "@/sim/store";
import type { Autopilot, Trade, WhyCard } from "@/sim/types";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { Button } from "@/ui/atoms/Button";
import { IconCheck, IconClock, IconMore, IconPause, IconPlay, IconShield, IconSliders, IconStop } from "@/ui/atoms/icons";
import { Notice } from "@/ui/molecules/Notice";
import { NavBar } from "@/ui/organisms/NavBar";
import { PnlChart, type PnlPoint } from "@/ui/organisms/PnlChart";
import { RiskNote } from "@/ui/molecules/RiskNote";
import { Segmented } from "@/ui/molecules/Segmented";
import { Text } from "@/ui/atoms/Text";
import { Tag } from "@/ui/atoms/Tag";
import { Stat, StatGrid } from "@/ui/molecules/Stat";
import { Change, ResultHeader } from "@/ui/molecules/ResultHeader";
import { PeriodPicker } from "@/ui/molecules/PeriodPicker";
import { TradeRow } from "@/ui/molecules/TradeRow";
import { EXIT_LABEL } from "@/sim/tradeMath";
import { formatPrice } from "@/domain/pricing";
import { Meter } from "@/ui/molecules/Meter";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { FeedRow } from "./FeedRow";
import { useStuck } from "@/ui/templates/edges";
import { PracticeCard } from "./PracticeCard";
import { AwayCard } from "./AwayCard";
import { GoLiveSheet } from "./GoLiveSheet";
import { HaltBanner } from "./HaltBanner";
import { IncidentCard } from "./IncidentCard";
import { RequestCard } from "./RequestCard";
import { RulesSheet } from "./RulesSheet";
import { StatusPill } from "./StatusPill";
import { WeekSheet } from "./WeekSheet";
import { WhySheet } from "./WhySheet";
import { Panel } from "@/ui/atoms/Panel";
import { SectionHeader } from "@/ui/molecules/Section";
import { TextButton } from "@/ui/atoms/TextButton";
import { InfoRow, ListGroup, NavRow, TextRow } from "@/ui/molecules/List";
import { v2 } from "@/content/setupV2";
import { GOAL_STYLE, HOLD_SHORT } from "@/domain/ownRules";
import { resolvedText } from "@/domain/playbook";
import { feedbackSource, ownOf, ownRuleLines } from "@/features/setup/stepsV2";
import { BRAND } from "@/content/brand";

type Tab = "overview" | "trades" | "rules" | "safety";
type Period = "1d" | "1w" | "1m" | "3m" | "all";
type SheetName = "rules" | "limits" | "live" | "stop" | "week" | "resume";
const SHEETS: SheetName[] = ["rules", "live", "stop", "week", "resume"];

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "trades", label: "Trades" },
  { id: "rules", label: "Rules" },
  { id: "safety", label: "Safety" },
];
const PERIODS: { id: Period; label: string; days: number; past: string }[] = [
  { id: "1d", label: "1D", days: 1, past: "today" },
  { id: "1w", label: "1W", days: 7, past: "past week" },
  { id: "1m", label: "1M", days: 30, past: "past month" },
  { id: "3m", label: "3M", days: 91, past: "past 3 months" },
  { id: "all", label: "All", days: Infinity, past: "since start" },
];

const money = (n: number, cents = true) => formatMoney(n, { sign: true, cents });
const eur = (n: number) => formatMoney(n, { cents: false });
const day = (iso: string | number) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/**
 * One Autopilot: who it is and how it's doing, the result curve, what needs you now,
 * then four tabs (overview, trades, rules, safety) and the two controls you use most.
 * tab / openTrade / openSheet come from the URL so a reviewer can link straight to a state.
 */
export function AutopilotPage({
  autopilot: a,
  tab: initialTab,
  openTrade: linked,
  openSheet,
}: {
  autopilot: Autopilot;
  tab?: string;
  openTrade?: string;
  openSheet?: string;
}) {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<Tab>(() => (TABS.some((t) => t.id === initialTab) ? (initialTab as Tab) : "overview"));
  const [period, setPeriod] = useState<Period>("all");
  const [scrub, setScrub] = useState<PnlPoint | null>(null);
  const [sheet, setSheet] = useState<SheetName | null>(() => (SHEETS.includes(openSheet as SheetName) ? (openSheet as SheetName) : null));
  const [tabsBar, tabsStuck] = useStuck<HTMLDivElement>();
  const [why, setWhy] = useState<{ why: WhyCard; trade?: Trade } | null>(() => {
    const t = a.trades.find((x) => x.id === linked);
    return t ? { why: t.why, trade: t } : null;
  });
  const [now] = useState(() => Date.now());
  // A trade you approved on this visit: confirm it where the request was, instead of letting the card vanish.
  const [seenFill, setSeenFill] = useState<string | null>(null);
  // Trades that were already there when the page opened never show the confirmation: only a fill from this visit does.
  const [openedBefore] = useState(() => new Set(a.trades.map((t) => t.id)));

  const m = a.mandate;
  const name = a.identity.name;
  const practice = m.mode === "demo";
  const stopped = a.status === "stopped";
  const net = netResult(a);
  const pct = (net / m.budget) * 100;
  const closed = a.trades.filter((t) => t.closedAt).sort((x, y) => y.closedAt!.localeCompare(x.closedAt!));
  const open = a.trades.filter((t) => !t.closedAt);
  const filled = open.find((t) => !openedBefore.has(t.id) && t.id !== seenFill);
  const wr = winRate(a.trades);
  const days = Math.max(1, Math.ceil((now - Date.parse(a.createdAt)) / 86_400_000));
  const room = Math.max(0, a.equity - m.floor);

  const all = resultSeries(a.trades, a.createdAt, stopped && a.stoppedAt ? Date.parse(a.stoppedAt) : now, net, m.riskPerTrade);
  const end = all.at(-1)!.t;
  const p = PERIODS.find((x) => x.id === period)!;
  const from = end - p.days * 86_400_000;
  const before = [...all].reverse().find((pt) => pt.t <= from);
  const after = all.find((pt) => pt.t > from);
  // The value where the period starts, read off the line, so the chart doesn't open with a jump.
  const atFrom = before && after ? before.v + ((after.v - before.v) * (from - before.t)) / Math.max(1, after.t - before.t) : before?.v ?? 0;
  const series = p.days === Infinity || !before ? all : [{ t: from, v: Math.round(atFrom * 100) / 100 }, ...all.filter((pt) => pt.t > from)];
  // A period that covers the whole history would repeat the big number, so the line says the past week.
  const whole = !before;
  const said = whole ? PERIODS[1] : p;
  const fromSaid = end - said.days * 86_400_000;
  const change = changeSince(a.trades, net, fromSaid);
  const periods = PERIODS;

  const open1 = (t: Trade) => setWhy({ why: t.why, trade: t });
  const big = scrub ? scrub.v : net;
  const sub = scrub ? (
    <Text as="span" tone="muted">{new Date(scrub.t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</Text>
  ) : (
    <Change value={change} period={said.past} />
  );

  const pauseBtn = !stopped && (
    a.status === "running" ? (
      <Button variant="secondary" onClick={() => dispatch({ type: "setStatus", id: a.id, status: "paused", at: nowIso() })}>
        <IconPause size={18} /> Pause
      </Button>
    ) : (
      <Button variant="secondary" disabled={!!state.halt} onClick={() => (a.statusNote ? setSheet("resume") : dispatch({ type: "setStatus", id: a.id, status: "running", at: nowIso() }))}>
        <IconPlay size={16} /> Resume
      </Button>
    )
  );
  // The bar follows the tab: on Safety it changes the limits, everywhere else the rules. One sheet, opened where it matters.
  const rulesBtn = !stopped && (
    <Button variant="secondary" onClick={() => setSheet(tab === "safety" ? "limits" : "rules")}>
      <IconSliders size={18} /> {tab === "safety" ? "Change limits" : "Change rules"}
    </Button>
  );

  const traded = closed.length > 0 || open.length > 0;
  // Before its first trade: a grey example line, so the page shows what will grow here. Only its stop is real.
  const chart = traded ? (
    <PnlChart points={series} stopAt={-(m.budget - m.floor)} onScrub={setScrub} axis="left" height={220} />
  ) : (
    <PnlChart points={exampleLine(m.budget - m.floor)} stopAt={-(m.budget - m.floor)} axis="left" height={220} example="Example. Yours starts with its first trade." />
  );
  const periodRow = traded && <PeriodPicker value={period} options={periods} onChange={setPeriod} />;

  const tabs = <Segmented label="Sections" value={tab} onChange={setTab} options={TABS.map((t) => ({ value: t.id, label: <Text as="span" variant="body" weight="regular">{t.label}</Text> }))} />;

  const body = (
    <div className="px-5 pt-5">
      {tab === "overview" && (
        <Overview
          a={a}
          wr={wr}
          days={days}
          closed={closed}
          onWhy={open1}
          onWeek={() => setSheet("week")}
          onRules={() => setSheet("rules")}
          onLive={() => setSheet("live")}
          onRequest={() => setWhy({ why: a.request!.why })}
        />
      )}
      {tab === "trades" && <Trades a={a} open={open} closed={closed} onWhy={open1} />}
      {tab === "rules" && <Rules a={a} />}
      {tab === "safety" && <Safety a={a} room={room} onStop={() => setSheet("stop")} />}
      <RiskNote className="mt-8 pb-8" />
    </div>
  );

  return (
    <>
      <NavBar
        title=""
        back="/autopilot"
        right={<MoreButton />}
      />
      <div className="-mt-12 flex h-12 items-center justify-center gap-2 pointer-events-none">
        <AutopilotAvatar avatar={a.identity.avatar} size={28} />
        <Text as="span" variant="headline" tone="strong" weight="medium">{name}</Text>
      </div>
      <header className="px-5 pt-3">
        {/* When the status runs long ("Paused by Tickmill"), the mode moves to its own line instead of breaking in two. */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <StatusPill status={a.status} mode={m.mode} />
          <Text as="span" variant="caption" tone="muted" className="whitespace-nowrap">{AUTONOMY_LABEL[m.autonomy]}</Text>
        </div>
        <ResultHeader className="mt-4" label="Result after fees" value={big} percent={pct} sub={sub} />
      </header>
      <div className="mt-3">{chart}</div>
      {periodRow && <div className="mt-2">{periodRow}</div>}
      <Alerts
        a={a}
        filled={a.request ? undefined : filled}
        onSeen={setSeenFill}
        onTrade={open1}
        onRules={() => setSheet("rules")}
        onWeek={() => setSheet("week")}
        onWhy={(w) => setWhy({ why: w })}
        className="mt-5 px-5"
      />
      {/* Pinned under the status bar, not behind it; once pinned it takes the white above it and a hairline below. */}
      <div
        ref={tabsBar}
        className={`sticky top-[var(--safe-top)] z-10 mt-6 bg-surface px-5 py-2 ${tabsStuck ? "shadow-[0_1px_0_var(--ap-hairline)] before:absolute before:inset-x-0 before:bottom-full before:h-[var(--safe-top)] before:bg-surface before:content-['']" : ""}`}
      >
        {tabs}
      </div>
      {body}
      {!stopped && (
        <div className="sticky bottom-0 z-10 grid grid-cols-2 gap-2.5 border-t border-hairline bg-surface/95 px-5 pb-[calc(12px+var(--safe-bottom,0px))] pt-3 backdrop-blur">
          {pauseBtn}
          {rulesBtn}
        </div>
      )}

      <WhySheet
        key={why?.trade?.id ?? "why"}
        open={!!why}
        onClose={() => setWhy(null)}
        why={why?.why}
        trade={why?.trade}
        name={name}
        apId={a.id}
        onCloseTrade={why?.trade && !stopped ? () => { dispatch({ type: "closeTrade", id: a.id, tradeId: why.trade!.id, at: nowIso() }); setWhy(null); } : undefined}
      />
      <RulesSheet key={`r-${a.version}-${sheet}`} a={a} open={sheet === "rules" || sheet === "limits"} focus={sheet === "limits" ? "limits" : undefined} onClose={() => setSheet(null)} />
      <WeekSheet a={a} open={sheet === "week"} onClose={() => setSheet(null)} onRules={() => setSheet("rules")} />
      {practice && <GoLiveSheet a={a} open={sheet === "live"} onClose={() => setSheet(null)} />}
      {/* After it paused itself, resuming is a decision: look at what went wrong first. */}
      <Sheet
        open={sheet === "resume"}
        onClose={() => setSheet(null)}
        title={`Resume ${name}?`}
        footer={
          <SheetActions
            main={<Button onClick={() => { dispatch({ type: "setStatus", id: a.id, status: "running", at: nowIso() }); setSheet(null); }}>Resume {name}</Button>}
            out="Keep it paused"
            onOut={() => setSheet(null)}
          />
        }
      >
        <Text variant="body" tone="default" leading="snug">
          {name} paused itself after losing {formatMoney(Math.abs(net))}. These are the trades that got it there:
        </Text>
        <ListGroup as="ul" className="mt-3">
          {closed.filter((t) => t.pnl < 0).slice(0, 3).map((t) => (
            <li key={t.id}>
              <NavRow
                label={`${symbolOf(t.instrument)} · ${day(t.closedAt!)}`}
                sub={t.review ? "What happened, and what changes" : "Why it took it"}
                value={<Text as="span" tone="loss" numeric>{money(t.pnl)}</Text>}
                onClick={() => { setSheet(null); setWhy({ why: t.why, trade: t }); }}
              />
            </li>
          ))}
        </ListGroup>
        <ListGroup className="mt-4">
          <InfoRow label="How it works now" value={m.autonomy === "mandate" ? AUTONOMY_LABEL[m.autonomy] : `${AUTONOMY_LABEL[m.autonomy]}: you decide`} />
          <InfoRow label="Room before it stops" value={`${formatMoney(room)} of ${formatMoney(m.budget - m.floor)}`} />
        </ListGroup>
      </Sheet>

      <Sheet
        open={sheet === "stop"}
        onClose={() => setSheet(null)}
        title={`Stop ${name}?`}
        footer={
          <SheetActions
            main={<Button variant="danger-outline" onClick={() => { dispatch({ type: "setStatus", id: a.id, status: "stopped", at: nowIso() }); setSheet(null); }}>Stop {name}</Button>}
            out="Keep it running"
            onOut={() => setSheet(null)}
          />
        }
      >
        <Text variant="body" tone="default" leading="snug">
          {name} closes {open.length === 1 ? "its open trade" : open.length > 1 ? `its ${open.length} open trades` : "nothing: it has no open trades"} at the next available price and stops for good.
          {practice ? "" : ` The balance, ${formatMoney(a.equity)}, goes back to your wallet.`} Its history stays here.
        </Text>
      </Sheet>
    </>
  );
}

/* ——— Header pieces ——— */

function MoreButton() {
  return (
    <Text as="span" tone="strong" className="grid size-11 place-items-center" aria-label="More">
      <IconMore size={22} />
    </Text>
  );
}

function Alerts({
  a,
  filled,
  onSeen,
  onTrade,
  onRules,
  onWeek,
  onWhy,
  className,
}: {
  a: Autopilot;
  filled?: Trade;
  onSeen: (id: string) => void;
  onTrade: (t: Trade) => void;
  onRules: () => void;
  onWeek: () => void;
  onWhy: (w: WhyCard) => void;
  className?: string;
}) {
  const { dispatch } = useApp();
  return (
    <div className={`space-y-3 empty:hidden ${className ?? ""}`}>
      {filled && (
        <Panel as="section" tone="outline" className="animate-[rise-in_350ms_ease-out]" role="status">
          <div className="flex items-center gap-2.5">
            {/* ds-allow: round status icon, the same green as the filled-trade tint */}
            <Text as="span" tone="gain" className="grid size-8 place-items-center rounded-full bg-gain-tint"><IconCheck size={16} /></Text>
            <Text variant="caption" tone="muted" className="flex-1">Done, as you approved</Text>
          </div>
          <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">
            I {filled.side === "buy" ? "bought" : "sold"} {symbolOf(filled.instrument)}.
          </Text>
          <StatGrid cols={3} className="mt-3">
            <Stat label="Filled at" value={filled.why.receipt?.fill ?? "—"} />
            <Stat label="Slippage" value={formatMoney(filled.why.receipt?.slippage ?? 0)} />
            <Stat label="At risk" value={formatMoney(filled.why.atRisk)} />
          </StatGrid>
          <Text variant="body" tone="default" leading="snug" className="mt-3">{filled.why.exitPlan}</Text>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button size="md" variant="secondary" onClick={() => onTrade(filled)}>See the trade</Button>
            <Button size="md" variant="dark" onClick={() => onSeen(filled.id)}>Got it</Button>
          </div>
        </Panel>
      )}

      <HaltBanner compact />
      <AwayCard a={a} onWeek={onWeek} />
      <IncidentCard a={a} onRules={onRules} />
      {a.statusNote && (
        <Notice tone="warn" role="status" title={`${a.identity.name} paused itself`}>{a.statusNote}</Notice>
      )}
      {a.pending && (
        <Panel className="flex items-start gap-3" role="status">
          <IconClock size={20} className="mt-0.5 shrink-0 text-ink-muted" />
          <div className="flex-1">
            <Text variant="body" tone="strong">{describePending(a.pending)}</Text>
            <Text variant="caption" tone="muted">Starts {new Date(a.pending.effectiveAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.</Text>
          </div>
          <TextButton onClick={() => dispatch({ type: "cancelPending", id: a.id, at: nowIso() })}>Cancel</TextButton>
        </Panel>
      )}
      {a.request && <RequestCard a={a} r={a.request} onWhy={() => onWhy(a.request!.why)} />}
    </div>
  );
}

/* ——— Tabs ——— */

function Overview({
  a, wr, days, closed, onWhy, onWeek, onLive,
}: {
  a: Autopilot; wr: number | null; days: number; closed: Trade[]; onWhy: (t: Trade) => void; onWeek: () => void; onRules: () => void; onLive: () => void; onRequest: () => void;
}) {
  const [allFeed, setAllFeed] = useState(false);
  const practice = a.mandate.mode === "demo";
  const feed = a.feed.filter((f) => f.kind !== "request");
  const stats: [string, string][] = [
    ["Trades", String(closed.length)],
    ["Won", wr === null ? "—" : `${Math.round(wr * 100)}%`],
    ["Worst fall", formatMoney(worstDrawdown(resultCurve(a.trades)), { cents: false })],
    practice ? ["Days", String(days)] : ["Locked in", formatMoney(a.setAside, { cents: false })],
  ];
  return (
    <div className="space-y-7">
      {practice && a.status !== "stopped" && <PracticeCard a={a} days={days} onGoLive={onLive} />}
      <StatGrid cols={4}>
        {stats.map(([k, v]) => <Stat key={k} kind="summary" label={k} value={v} />)}
      </StatGrid>
      {closed.length > 0 && (
        <ListGroup>
          <NavRow label="Weekly summary" onClick={onWeek} />
        </ListGroup>
      )}
      <section>
        <SectionHeader right={feed.length > 4 ? <TextButton onClick={() => setAllFeed((v) => !v)}>{allFeed ? "Show less" : "Show all"}</TextButton> : undefined}>
          {copy.autopilot.activity}
        </SectionHeader>
        <ol>
          {(allFeed ? feed : feed.slice(0, 4)).map((f, i, shown) => (
            <FeedRow key={f.id} item={f} last={i === shown.length - 1} onOpen={f.tradeId ? () => { const t = a.trades.find((x) => x.id === f.tradeId); if (t) onWhy(t); } : undefined} />
          ))}
        </ol>
      </section>
      {a.practice && (
        <Notice size="sm">
          Practice: {a.practice.days} days, {a.practice.trades} trades, {money(a.practice.net)}. Not counted above.
        </Notice>
      )}
    </div>
  );
}

function Trades({ a, open, closed, onWhy }: { a: Autopilot; open: Trade[]; closed: Trade[]; onWhy: (t: Trade) => void }) {
  const markets = byMarket(a.trades);
  if (!open.length && !closed.length) return <Text variant="body" tone="muted" className="py-10 text-center">No trades yet.</Text>;
  const row = (t: Trade) => (
    <li key={t.id}>
      <TradeRow
        market={symbolOf(t.instrument)}
        tag={t.closedBy === "you" ? <Tag>Closed by you</Tag> : undefined}
        // Open: where its stop and target wait. Closed: what closed it, and when.
        sub={[
          // The size is in its Why card; here the side, so an open trade's stop and target fit on one line.
          t.side === "buy" ? "Buy" : "Sell",
          ...(t.exit
            ? [t.closedBy !== "you" ? EXIT_LABEL[t.exit.reason] : null, day(t.closedAt!)]
            : [`Stop ${formatPrice(t.instrument, t.stop)}`, `Target ${formatPrice(t.instrument, t.target)}`]),
        ].filter(Boolean).join(" · ")}
        pnl={t.pnl}
        onClick={() => onWhy(t)}
      />
    </li>
  );
  return (
    <div className="space-y-7">
      {open.length > 0 && <ListGroup as="ul" title="Open now">{open.map(row)}</ListGroup>}
      {markets.length > 0 && (
        <section>
          <SectionHeader>By market</SectionHeader>
          <StatGrid scroll>
            {markets.map((r) => (
              <Stat key={r.instrument} kind="market" label={symbolOf(r.instrument)} value={money(r.net, false)} tone={r.net < 0 ? "loss" : "gain"} sub={`${r.won} of ${r.trades} won`} />
            ))}
          </StatGrid>
        </section>
      )}
      {closed.length > 0 && <ListGroup as="ul" title="Closed">{closed.map(row)}</ListGroup>}
    </div>
  );
}

/**
 * The answers from setup, grouped and worded as in setup and in "Change rules", in the same order.
 * The same grouped list setup uses for "Set for you"; changing happens in one sheet, from the bar below.
 */
function Rules({ a }: { a: Autopilot }) {
  const m = a.mandate;
  const live = m.mode === "live";
  const own = ownOf(m);
  const lines = ownRuleLines(m);
  // "Closes trades the same day · a few a day" → "A few a day": the hold has its own row, from the rule itself.
  const often = GOAL_STYLE[m.goal].line.split(" · ")[1]?.replace(/^./, (c) => c.toUpperCase());
  const words = own.playbook ? own.playbook.rules.filter((x) => !x.refused).map((x) => resolvedText(x, own.playbook!.answers)) : [];
  return (
    <div className="space-y-6">
      <ListGroup title="Goal" footer="To aim for something else, set up a new Autopilot.">
        <InfoRow label="Aims to" value={copy.setup.goal.options[m.goal][0]} />
        <InfoRow label={v2.rules.hold} value={HOLD_SHORT[own.hold]} />
        {often && <InfoRow label="How often" value={often} />}
      </ListGroup>
      <ListGroup title="Markets">
        <InfoRow label={m.instruments.length === 1 ? "1 market" : `${m.instruments.length} markets`} value={m.instruments.map(symbolOf).join(", ")} />
      </ListGroup>
      <ListGroup title="Money" footer="The limits that stop it are under Safety.">
        <InfoRow label={live ? "In its account" : "Virtual money"} value={eur(m.budget)} />
        <InfoRow label="Most it can lose on one trade" value={eur(m.riskPerTrade)} />
      </ListGroup>
      <ListGroup title="Who presses the button">
        <InfoRow label="Mode" value={AUTONOMY_LABEL[m.autonomy]} />
        {m.autonomy !== "suggest" && <InfoRow label="Read the reasons before approving" value={a.readFirst ? "On" : "Off"} />}
      </ListGroup>
      <ListGroup title={v2.ownRow}>
        {lines.map(([k, v]) => (
          <InfoRow key={k} label={k} value={v} />
        ))}
        {words.map((w, i) => (
          <TextRow key={w} lead={<Text as="span" variant="body" tone="muted" numeric className="w-4">{i + 1}</Text>} label={w} />
        ))}
        {own.feedback?.map((r) => <TextRow key={r.id} label={r.text} sub={feedbackSource(r)} />)}
        {lines.length === 0 && words.length === 0 && !own.feedback?.length && <InfoRow label="None added" value="It follows the rules above" />}
      </ListGroup>
      <ListGroup title="Costs">
        <InfoRow label="Account type" value={ACCOUNT_TYPES[m.account].label} />
      </ListGroup>
    </div>
  );
}

/** What protects the money: the same grouped list as the Rules tab. */
function Safety({ a, room, onStop }: { a: Autopilot; room: number; onStop: () => void }) {
  const m = a.mandate;
  const own = ownOf(m);
  const r = copy.setup.risk;
  return (
    <div className="space-y-6">
      <Panel pad="none" className="px-4 pb-4 pt-1">
        <Meter label="Room before it stops" value={room} max={m.budget - m.floor} right={`${eur(room)} left`} />
      </Panel>
      {/* The limits you set, and changed from here ("Change limits" below): Rules holds what it trades, Safety what stops it. */}
      <ListGroup title="Limits you set" footer={v2.money.pause(own.dailyLossX * m.riskPerTrade)}>
        <InfoRow label={r.floor} value={eur(m.floor)} />
        <InfoRow label={v2.money.dayRow} value={v2.money.day(own.dailyLossX * m.riskPerTrade)} />
        <InfoRow label={v2.money.onceRow} value={v2.money.once(own.maxOpen, m.riskPerTrade)} />
        <InfoRow label={r.setAside} value={m.setAside ? "On" : "Off"} />
      </ListGroup>
      <ListGroup title="What protects the money">
        <InfoRow label="Its own account" value="Kept apart from your money" />
        <InfoRow label="Most you can lose" value={`${eur(m.budget)}, never more`} />
        <InfoRow label="Riskier changes" value="Start after 24 hours" />
        <InfoRow label={`${BRAND} can pause it`} value="In extreme markets" />
      </ListGroup>
      <ListGroup>
        <NavRow lead={<IconShield size={18} className="shrink-0 text-ink-muted" />} label={`What ${a.identity.name} is allowed to do`} href={`/autopilot/control?id=${a.id}`} />
      </ListGroup>
      {a.status !== "stopped" && (
        <Button variant="danger-outline" onClick={onStop}>
          <IconStop size={18} /> Stop {a.identity.name}
        </Button>
      )}
    </div>
  );
}

/** A made-up week of ups and downs, sized to the stop so the stop line sits in view. Shown in grey, never as a result. */
function exampleLine(stop: number): PnlPoint[] {
  const shape = [0, 0.18, 0.08, 0.3, 0.16, -0.12, -0.05, 0.22, 0.12, 0.34, 0.2, 0.26];
  const end = Date.now();
  return shape.map((f, i) => ({ t: end - (shape.length - 1 - i) * 14 * 3_600_000, v: f * stop }));
}
