import type { Autopilot, FeedItem, Trade } from "./types";

const DAY = 86_400_000;

export type WeekSummary = {
  from: string;
  to: string;
  closed: Trade[];
  won: number;
  net: number;
  best?: Trade;
  worst?: Trade;
  /** Every closed trade risked no more than the limit. */
  keptLimit: boolean;
  costs: number;
  skipped: number;
  quietDays: number;
  declined: number;
  expired: number;
  closedByYou: number;
};

/** The 7 days up to the latest closed trade: deterministic, so the summary never depends on the clock. */
export function weekSummary(a: Autopilot): WeekSummary | null {
  const closedAll = a.trades.filter((t) => t.closedAt).sort((x, y) => y.closedAt!.localeCompare(x.closedAt!));
  if (!closedAll.length) return null;
  const to = closedAll[0].closedAt!;
  const from = new Date(Date.parse(to) - 7 * DAY).toISOString();
  const inWeek = (iso: string) => iso > from && iso <= to;
  const closed = closedAll.filter((t) => inWeek(t.closedAt!));
  const feed = a.feed.filter((f) => inWeek(f.at));
  const byPnl = [...closed].sort((x, y) => y.pnl - x.pnl);
  const count = (fn: (f: FeedItem) => boolean) => feed.filter(fn).length;
  return {
    from,
    to,
    closed,
    won: closed.filter((t) => t.pnl > 0).length,
    net: Math.round(closed.reduce((s, t) => s + t.pnl, 0) * 100) / 100,
    best: byPnl[0]?.pnl > 0 ? byPnl[0] : undefined,
    worst: (byPnl.at(-1)?.pnl ?? 0) < 0 ? byPnl.at(-1) : undefined,
    keptLimit: closed.every((t) => t.why.atRisk <= a.mandate.riskPerTrade),
    costs: Math.round(closed.reduce((s, t) => s + t.costs, 0) * 100) / 100,
    skipped: count((f) => f.kind === "skip"),
    quietDays: count((f) => f.kind === "quiet"),
    declined: count((f) => f.kind === "you" && f.text.startsWith("Declined")),
    expired: count((f) => f.kind === "note" && f.text.includes("plan expired")),
    closedByYou: closed.filter((t) => t.closedBy === "you").length,
  };
}

export type Away = {
  since: string;
  items: FeedItem[];
  closed: Trade[];
  net: number;
  opened: number;
  expired: number;
};

/** What happened since the client last looked at this Autopilot. Null when nothing did. */
export function awaySummary(a: Autopilot): Away | null {
  if (!a.seenAt) return null;
  const since = a.seenAt;
  const items = a.feed.filter((f) => f.at > since && f.kind !== "request" && f.kind !== "you");
  if (!items.length) return null;
  const closed = a.trades.filter((t) => t.closedAt && t.closedAt > since);
  return {
    since,
    items,
    closed,
    net: Math.round(closed.reduce((s, t) => s + t.pnl, 0) * 100) / 100,
    /** Opened since and still open. */
    opened: a.trades.filter((t) => !t.closedAt && t.openedAt > since).length,
    expired: items.filter((f) => f.text.includes("plan expired")).length,
  };
}
