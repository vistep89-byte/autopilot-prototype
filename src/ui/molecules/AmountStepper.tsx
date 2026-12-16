import { Text } from "@/ui/atoms/Text";
import { formatMoney } from "@/domain/money";
import { IconMinus, IconPlus } from "@/ui/atoms/icons";

/** AmountStepper — an amount of money in round steps, with − and + either side and the figure in the middle. */
export function AmountStepper({
  value,
  min,
  max,
  step,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const btn =
    "grid size-11 place-items-center rounded-full bg-surface-control text-ink-strong transition-transform active:scale-95 active:bg-surface-control-pressed disabled:opacity-35";
  return (
    <div className="flex items-center justify-between gap-3" role="group" aria-label={label}>
      <button type="button" aria-label="Less" className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
        <IconMinus size={20} />
      </button>
      <Text as="output" variant="display" tone="strong" numeric aria-live="polite">
        {formatMoney(value, { cents: false })}
      </Text>
      <button type="button" aria-label="More" className={btn} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
        <IconPlus size={20} />
      </button>
    </div>
  );
}
