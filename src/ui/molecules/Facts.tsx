import type { ReactNode } from "react";
import { Text } from "@/ui/atoms/Text";

/** Facts — a few small figures in a row, label over value (Trades 14 · Won 57% · Running 21 days). No tiles: it sits inside a card. */
export function Facts({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <dl className="flex gap-6">
      {items.map(([k, v], i) => (
        <div key={i}>
          <Text as="dt" variant="caption" tone="muted" leading="tight">{k}</Text>
          <Text as="dd" variant="caption" tone="default" leading="tight" numeric>{v}</Text>
        </div>
      ))}
    </dl>
  );
}
