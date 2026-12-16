import { textStyle } from "./Text";
import { IconCheck } from "@/ui/atoms/icons";

/** Chip — one of several choices you can pick together (markets), with an optional badge saying what it is. */
export function Chip({
  label,
  badge,
  selected,
  disabled,
  onToggle,
}: {
  label: string;
  badge?: string;
  selected: boolean;
  disabled?: boolean;
  onToggle?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onToggle}
      className={`inline-flex h-10 items-center gap-2 rounded-full pl-3.5 pr-3 ${textStyle({ variant: "body" })} transition-colors duration-150 ${
        disabled
          ? "bg-surface-sunken text-[#b0b0b0]"
          : selected
            ? "bg-ink-strong text-white"
            : "bg-surface text-ink-strong ring-1 ring-inset ring-line active:bg-surface-sunken"
      }`}
    >
      {selected && <IconCheck size={16} />}
      <span>{label}</span>
      {badge && (
        <span
          className={`rounded-md px-1.5 py-[1px] ${textStyle({ variant: "micro", numeric: true })} ${
            selected ? "bg-white/15 text-white/85" : "bg-surface-muted text-ink-muted"
          }`}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
