import { Text } from "@/ui/atoms/Text";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconCheck, IconChevronRight } from "@/ui/atoms/icons";
import { Toggle } from "@/ui/atoms/Toggle";
import { SectionHeader } from "./Section";

/**
 * List — the iOS grouped list, and the only way the app shows rows of label and value.
 *
 * ListGroup  the container: an optional header above (the same small grey capitals as every
 *            SectionHeader), rows split by hairlines, an optional footer under it.
 *            tone  outline  a white card with a hairline: on a page or in a sheet (default)
 *                  sunken   a grey card: a list inside another card (an incident, a request)
 *                  plain    hairlines only: a list that already sits in a card of its own
 *            as    div, or ul / ol when the rows are a real list (each row then sits in an li)
 *
 * Each row is one of six kinds and nothing else:
 * InfoRow    a fact, read-only: label left (grey), value right (dark, right-aligned).
 *            sub       a line under the label (a date, where it came from)
 *            stacked   label above, value under it: for a value too long to sit on the right (an exit plan)
 *            emphasis  the total of the rows above it (Result after costs)
 * NavRow     opens something: label (+ sub), value on the right in grey, chevron.
 *            action    a verb in place of the value ("Verify"): it starts something; grey, like a value.
 *            lead      an icon or picture in front
 * ToggleRow  label (+ sub) and a switch.
 * ChoiceRow  one option of a single choice: label (+ sub), a check when it's the one picked.
 * TextRow    a rule or a note in words: the text, where it came from under it, an optional action; lead: a
 *            number or an icon in front.
 * TradeRow   one trade (in TradeRow.tsx): a NavRow with the market, what it was and its result.
 *
 * With a sub line, what sits on the right (switch, value, chevron, check) stays on the label's first
 * line, so a longer description grows the row downwards and the control does not move.
 * Not lists, and not built from rows: a few figures side by side (StatGrid / Stat, Facts) and
 * the prices of one trade (PriceLadder).
 */
const GROUP_TONE = {
  outline: "rounded-card bg-surface ring-1 ring-inset ring-hairline",
  sunken: "rounded-tile bg-surface-sunken",
  plain: "",
} as const;

/** ListGroup — the iOS grouped list: a header in small grey capitals, rows split by hairlines, a footer
 *  that explains the group. Every list of rows in the app sits in one; tone outline, sunken or plain. */
export function ListGroup({
  title,
  right,
  footer,
  tone = "outline",
  as: Tag = "div",
  label,
  children,
  className = "",
}: {
  title?: ReactNode;
  /** An action on the header's line ("Show all"). */
  right?: ReactNode;
  footer?: ReactNode;
  tone?: keyof typeof GROUP_TONE;
  as?: "div" | "ul" | "ol";
  /** An accessible name when there is no title. */
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className} aria-label={title ? undefined : label}>
      {title && <SectionHeader as="h3" right={right} className="mb-1.5">{title}</SectionHeader>}
      <Tag className={`divide-y divide-hairline overflow-hidden ${GROUP_TONE[tone]}`}>{children}</Tag>
      {footer && <Text variant="caption" tone="muted" leading="snug" className="mt-1.5">{footer}</Text>}
    </section>
  );
}

function Label({ label, sub }: { label: ReactNode; sub?: ReactNode }) {
  return (
    <span className="min-w-0 flex-1">
      <Text as="span" variant="body" tone="strong" className="block">{label}</Text>
      {sub && <Text as="span" variant="caption" tone="muted" leading="snug" className="mt-0.5 block">{sub}</Text>}
    </span>
  );
}

const ROW = "flex min-h-12 w-full items-center gap-3 px-4 py-3 text-left";
const ROW_TOP = "flex min-h-12 w-full items-start gap-3 px-4 py-3 text-left";

/** Holds a right-hand control at the height of the label's first line (text-body: 21 px). */
function FirstLine({ children }: { children: ReactNode }) {
  return <span className="flex h-[21px] shrink-0 items-center gap-3">{children}</span>;
}

/** NavRow — a row that opens something: label (+ sub), the value on the right, a chevron.
 *  action: a verb in place of the value ("Verify"), for a row that starts a task. It looks the same as a value:
 *  grey words, grey chevron, as in iOS Settings. One look for every row that opens something; blue stays for text links. */
export function NavRow({ label, sub, value, action, onClick, href, lead }: { label: ReactNode; sub?: ReactNode; value?: ReactNode; action?: string; onClick?: () => void; href?: string; lead?: ReactNode }) {
  // A row with a picture in front stays centred on it; a row of words keeps the chevron on the first line.
  const top = Boolean(sub) && !lead;
  const shown = action ?? value;
  const trail = (
    <>
      {/* On the first line the value sits in a box sized to its content, where a % cap would cut it ("Ver…"): keep it whole. */}
      {shown !== undefined && (
        <Text as="span" variant="body" tone="muted" className={`text-right ${top ? "whitespace-nowrap" : "max-w-[55%] truncate"}`}>{shown}</Text>
      )}
      {/* Close to its value, like iOS Settings. */}
      <IconChevronRight size={18} className="-ml-2 shrink-0 text-ink-muted" />
    </>
  );
  const body = (
    <>
      {lead}
      <Label label={label} sub={sub} />
      {top ? <FirstLine>{trail}</FirstLine> : trail}
    </>
  );
  const row = top ? ROW_TOP : ROW;
  return href ? (
    <Link href={href} className={`${row} active:bg-surface-sunken`}>{body}</Link>
  ) : (
    <button type="button" onClick={onClick} className={`${row} active:bg-surface-sunken`}>{body}</button>
  );
}

/** ToggleRow — a row with a switch: label (+ sub) and a Toggle. */
export function ToggleRow({ label, sub, checked, onChange }: { label: string; sub?: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={sub ? ROW_TOP : ROW}>
      <Label label={label} sub={sub} />
      {sub ? (
        <FirstLine>
          <Toggle label={label} checked={checked} onChange={onChange} />
        </FirstLine>
      ) : (
        <Toggle label={label} checked={checked} onChange={onChange} />
      )}
    </div>
  );
}

/** A rule or note in words, with where it came from under it, and an optional action on its first line ("Remove").
 *  lead: a number or an icon in front, on the first line. */
export function TextRow({ label, sub, action, lead }: { label: ReactNode; sub?: ReactNode; action?: ReactNode; lead?: ReactNode }) {
  return (
    <div className={ROW_TOP}>
      {lead && <FirstLine>{lead}</FirstLine>}
      <Label label={label} sub={sub} />
      {action && <FirstLine>{action}</FirstLine>}
    </div>
  );
}

/** ChoiceRow — one option of a single choice (a picker sheet): label (+ sub), a check on the one picked. */
export function ChoiceRow({ label, sub, selected, onSelect }: { label: ReactNode; sub?: ReactNode; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={onSelect} className={`${sub ? ROW_TOP : ROW} active:bg-surface-sunken`}>
      <Label label={label} sub={sub} />
      <FirstLine>{selected ? <IconCheck size={18} className="text-primary" /> : <span className="size-[18px]" />}</FirstLine>
    </button>
  );
}

/** InfoRow — a read-only fact: label and value. For receipts, results and what was set for you. */
export function InfoRow({
  label,
  value,
  sub,
  tone = "default",
  stacked = false,
  emphasis = false,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "default" | "gain" | "loss";
  stacked?: boolean;
  emphasis?: boolean;
}) {
  const v = tone === "gain" ? "gain" : tone === "loss" ? "loss" : "strong";
  if (stacked)
    return (
      <div className="px-4 py-3">
        <Text as="span" variant="caption" tone="muted" className="block">{label}</Text>
        <Text as="span" variant="body" tone={v} leading="snug" className="mt-0.5 block">{value}</Text>
      </div>
    );
  return (
    <div className={`${sub ? ROW_TOP : ROW} justify-between`}>
      {/* The label takes what the value leaves; a long value wraps under itself, right-aligned, within 70%. */}
      <span className="min-w-0 flex-1">
        <Text as="span" variant="body" tone={emphasis ? "strong" : "muted"} weight={emphasis ? "semibold" : undefined} className="block">{label}</Text>
        {sub && <Text as="span" variant="caption" tone="muted" leading="snug" className="mt-0.5 block">{sub}</Text>}
      </span>
      <Text as="span" variant="body" tone={v} weight={emphasis ? "semibold" : undefined} numeric className="max-w-[70%] shrink-0 text-right">{value}</Text>
    </div>
  );
}
