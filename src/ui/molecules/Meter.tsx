"use client";
import { Text } from "@/ui/atoms/Text";

/** A labelled bar: how much of a limit is still free. */
export function Meter({ label, value, max, right }: { label: string; value: number; max: number; right: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="mt-3">
      <Text as="div" variant="body" className="flex justify-between">
        <Text as="span" tone="default">{label}</Text>
        <Text as="span" tone="strong" numeric>{right}</Text>
      </Text>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-primary-track/50" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label}>
        <div className={`h-full rounded-full transition-[width] duration-500 ${pct < 40 ? "bg-primary" : "bg-ink-strong"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
