import { Text } from "@/ui/atoms/Text";

/** PeriodPicker — the time range under a chart (1D · 1W · 1M · 3M · All). One choice, as a radio group. */
export function PeriodPicker<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex justify-center gap-1" role="radiogroup" aria-label="Period">
      {options.map((x) => {
        const on = value === x.id;
        return (
          <Text
            as="button"
            key={x.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(x.id)}
            variant="body"
            numeric
            tone={on ? "strong" : "muted"}
            weight={on ? "semibold" : undefined}
            className={`min-w-12 rounded-tile px-2.5 py-1.5 ${on ? "bg-surface-muted" : ""}`}
          >
            {x.label}
          </Text>
        );
      })}
    </div>
  );
}
