import type { ReactNode } from "react";
import { Money } from "@/ui/atoms/Money";
import { NavRow, TextRow } from "./List";

/** TradeRow — one trade in a list: the market (and a tag), what it was, its result, and a way into its Why card.
 *  A NavRow, so it sits in a ListGroup like every other row. Without onClick it only reads (a weekly summary). */
export function TradeRow({ market, tag, sub, pnl, onClick }: { market: ReactNode; tag?: ReactNode; sub: ReactNode; pnl: number; onClick?: () => void }) {
  const label = tag ? <span className="flex items-center gap-2">{market}{tag}</span> : market;
  const result = <Money value={pnl} variant="body" tone="result" />;
  return onClick ? <NavRow label={label} sub={sub} value={result} onClick={onClick} /> : <TextRow label={label} sub={sub} action={result} />;
}
