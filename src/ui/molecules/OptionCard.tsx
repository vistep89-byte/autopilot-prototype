import { Text } from "@/ui/atoms/Text";
import type { ReactNode } from "react";
import { IconLock } from "@/ui/atoms/icons";

/** Radio-style card. The broker's app uses white cards with a soft shadow for form groups. */
export function OptionCard({
  title,
  body,
  selected,
  onSelect,
  locked,
  lockedLabel,
  children,
}: {
  title: string;
  body: string;
  selected: boolean;
  onSelect?: () => void;
  locked?: boolean;
  lockedLabel?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={locked}
      onClick={locked ? undefined : onSelect}
      className={`w-full rounded-2xl px-4 py-3.5 text-left transition-[box-shadow,background-color] duration-200 ${
        locked
          ? "bg-surface-sunken text-ink-muted"
          : selected
            ? "bg-surface shadow-[0_0_0_2px_var(--ap-primary)]"
            : "bg-surface shadow-[0_0_0_1px_var(--ap-hairline),0_2px_8px_rgba(0,0,0,.05)] active:bg-surface-sunken"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] ${
            locked ? "border-line" : selected ? "border-primary" : "border-line"
          }`}
        >
          {locked ? (
            <IconLock size={13} />
          ) : (
            selected && <span className="size-3 rounded-full bg-primary" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <Text as="span" variant="body-lg" tone={locked ? "inherit" : "strong"} className="block">{title}</Text>
          <Text as="span" variant="body" tone="muted" leading="snug" className="mt-0.5 block">{locked && lockedLabel ? lockedLabel : body}</Text>
          {children}
        </span>
      </div>
    </button>
  );
}
