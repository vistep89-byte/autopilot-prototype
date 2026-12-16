import type { ReactNode } from "react";
import { Text, type TextTone } from "@/ui/atoms/Text";

/**
 * Stat — one figure and what it is, on a small grey tile. StatGrid lays them out evenly.
 *
 * kind    receipt  label above, figure in body: the facts of one trade (Size · At risk · Within limits)
 *         summary  figure above in body-lg, label under it: how it's doing (Trades · Won · Worst fall)
 *         market   label, figure, a line under it, left-aligned: one market in "By market"
 * tone    the figure's colour (strong by default; gain or loss for a result)
 */
export function Stat({
  label,
  value,
  sub,
  kind = "receipt",
  tone = "strong",
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  kind?: "receipt" | "summary" | "market";
  tone?: TextTone;
}) {
  if (kind === "market")
    return (
      <div className="min-w-[30%] flex-1 rounded-card bg-surface-sunken px-3 py-2.5">
        <Text as="dt" variant="caption" tone="muted">{label}</Text>
        <Text as="dd" variant="body-lg" tone={tone} numeric>{value}</Text>
        {sub && <Text as="dd" variant="micro" tone="muted">{sub}</Text>}
      </div>
    );
  if (kind === "summary")
    return (
      <div className="flex flex-col-reverse rounded-tile bg-surface-sunken px-1 py-2.5 text-center">
        <Text as="dt" variant="micro" tone="muted">{label}</Text>
        <Text as="dd" variant="body-lg" tone={tone} numeric>{value}</Text>
      </div>
    );
  return (
    <div className="rounded-tile bg-surface-sunken px-2 py-2 text-center">
      <Text as="dt" variant="micro" tone="muted">{label}</Text>
      <Text as="dd" variant="body" tone={tone} numeric>{value}</Text>
    </div>
  );
}

/** A row of Stats, evenly split. scroll: a row that can run past the screen (markets). */
export function StatGrid({ children, cols, scroll = false, className = "" }: { children: ReactNode; cols?: 3 | 4; scroll?: boolean; className?: string }) {
  const layout = scroll ? "flex gap-2 overflow-x-auto no-scrollbar" : cols === 4 ? "grid grid-cols-4 gap-2" : cols === 3 ? "grid grid-cols-3 gap-2" : "grid auto-cols-fr grid-flow-col gap-2";
  return <dl className={`${layout} ${className}`}>{children}</dl>;
}
