import { Money } from "@/ui/atoms/Money";
import { Text } from "@/ui/atoms/Text";

export type LadderRow = {
  label: string;
  price: string;
  /** What the trade makes or loses at this price, after costs. Left out for the entry. */
  money?: number;
  /** The entry: the line is green above it (the winning side) and red below it. */
  entry?: boolean;
  /** Where the price is now, or where the trade closed: drawn larger, in bold. */
  mark?: boolean;
  /** A short line under the label, e.g. "Moved from 1.16240". */
  note?: string;
};

/**
 * PriceLadder — a trade's prices in one column, the winning side on top: Target, Now, Entry, Stop.
 * The same order for a buy and a sell, so the client reads "up is good" without knowing which way prices run.
 * Rows come in that order from the screen; the ladder only draws them.
 */
export function PriceLadder({ rows }: { rows: LadderRow[] }) {
  const entryAt = rows.findIndex((r) => r.entry);
  return (
    <ul aria-label="Prices for this trade">
      {rows.map((r, i) => (
        // Each dot is centred on its label's first line (8 px padding + half of the 21 px line = 18.5 px),
        // and the line runs from this dot's centre to the next one's.
        <li key={r.label} className="relative flex items-start gap-3 py-2 pl-5">
          {i < rows.length - 1 && (
            <span aria-hidden className={`absolute left-[4px] top-[19px] -bottom-[19px] w-0.5 rounded-full ${i < entryAt ? "bg-gain" : "bg-loss"} opacity-60`} />
          )}
          <span
            aria-hidden
            className={`absolute rounded-full shadow-[0_0_0_3px_var(--ap-surface)] ${r.mark ? "left-[-1.5px] top-[12px] size-[13px] bg-ink-strong" : `left-[0.5px] top-[14px] size-[9px] ${r.entry ? "bg-ink-muted" : i < entryAt ? "bg-gain" : "bg-loss"}`}`}
          />
          <span className="flex-1">
            <Text as="span" variant="body" tone={r.mark ? "strong" : "default"} weight={r.mark ? "semibold" : undefined} className="block">{r.label}</Text>
            {r.note && <Text as="span" variant="caption" tone="muted" className="block">{r.note}</Text>}
          </span>
          <Text as="span" variant="body" tone="strong" numeric weight={r.mark ? "semibold" : undefined}>{r.price}</Text>
          {/* On the same 21 px line as the price, so the two figures share a baseline. */}
          <Text as="span" variant="body" className="w-[72px] text-right">
            {r.money !== undefined && <Money value={r.money} variant="body" tone="result" weight={r.mark ? "semibold" : undefined} />}
          </Text>
        </li>
      ))}
    </ul>
  );
}
