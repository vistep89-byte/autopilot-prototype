import { Text } from "@/ui/atoms/Text";
import type { ReactNode } from "react";

/** iOS segmented control in the broker app's greys. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode; sub?: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-[10px] bg-surface-muted p-[3px]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded-[8px] px-2 py-1.5 text-center transition-[background-color,box-shadow] duration-200 ${
              on ? "bg-surface shadow-[0_1px_3px_rgba(0,0,0,.12),0_0_0_.5px_rgba(0,0,0,.04)]" : ""
            }`}
          >
            <Text as="span" variant="body" numeric tone={on ? "strong" : "default"} weight={on ? "semibold" : undefined} className="block">{o.label}</Text>
            {o.sub && <Text as="span" variant="micro" tone="muted" numeric className="block">{o.sub}</Text>}
          </button>
        );
      })}
    </div>
  );
}
