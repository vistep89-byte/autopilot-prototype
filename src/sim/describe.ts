import { AUTONOMY_LABEL } from "@/domain/mandate";
import { symbolOf } from "@/domain/instruments";
import { formatMoney } from "@/domain/money";
import type { PendingChange } from "./types";

const eur = (n: number) => formatMoney(n, { cents: false });

/** "Per-trade limit: €10 → €20", for any rule change waiting its 24 hours. */
export function describePending(p: PendingChange): string {
  if (p.field === "instruments") {
    const added = p.value.filter((x) => !p.from.includes(x)).map(symbolOf);
    return `Markets: adds ${added.join(", ")}`;
  }
  if (p.field === "budget") return `Money in its account: ${eur(p.from)} → ${eur(p.value)}, from your wallet`;
  if (p.field === "autonomy") return `How much it does on its own: ${AUTONOMY_LABEL[p.from]} → ${AUTONOMY_LABEL[p.value]}`;
  return `${p.field === "riskPerTrade" ? "Per-trade limit" : "Stop level"}: ${eur(p.from)} → ${eur(p.value)}`;
}
