import type { ReactNode } from "react";
import { Money, Percent } from "@/ui/atoms/Money";
import { Text } from "@/ui/atoms/Text";

/**
 * ResultHeader — the one big number on a screen: what it is, the figure, and what moved it lately.
 * Used at the top of the Autopilot list, an Autopilot's page and the weekly summary, so the result
 * reads the same everywhere.
 *
 * label    what the number is ("Result after fees")
 * value    the result in €; red when below zero, never green (green at this size would shout)
 * percent  the same result as a return, beside it on the same line, one step smaller
 * sub      the line under it: the change over a period, or the time under the finger on the chart
 * align    start (a page header) · center (a sheet)
 */
export function ResultHeader({
  label,
  value,
  percent,
  percentLabel = "Return",
  sub,
  align = "start",
  className = "",
}: {
  label?: ReactNode;
  value: number;
  percent?: number;
  percentLabel?: ReactNode;
  sub?: ReactNode;
  align?: "start" | "center";
  className?: string;
}) {
  const center = align === "center";
  return (
    <div className={`${center ? "text-center" : ""} ${className}`}>
      <div className={percent !== undefined ? "grid grid-cols-2 gap-3" : ""}>
        <div>
          {label && <Text variant="caption" tone="muted">{label}</Text>}
          <Money as="p" value={value} variant="display" tone="loss" />
        </div>
        {percent !== undefined && (
          <div className="text-right">
            <Text variant="caption" tone="muted">{percentLabel}</Text>
            {/* One step below the display figure, on its 40 px line: the € figure leads, the % supports it. */}
            <Percent as="p" value={percent} variant="figure" />
          </div>
        )}
      </div>
      {sub && <Text variant="body" numeric className="mt-1">{sub}</Text>}
    </div>
  );
}

/** "+€34.80 past week": a change over a period, coloured as a result. */
export function Change({ value, period }: { value: number; period: string }) {
  return (
    <Text as="span" tone={value > 0 ? "gain" : value < 0 ? "loss" : "muted"}>
      <Money value={Math.round(value * 100) / 100} /> {period}
    </Text>
  );
}
