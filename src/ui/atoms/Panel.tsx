import type { ElementType, HTMLAttributes, ReactNode } from "react";

export type PanelTone = "sunken" | "warn" | "outline" | "raised" | "accent" | "alert" | "success";

const TONE: Record<PanelTone, string> = {
  sunken: "bg-surface-sunken",
  warn: "bg-warn-tint",
  outline: "bg-surface ring-1 ring-inset ring-hairline",
  raised: "bg-surface shadow-[0_0_0_1px_var(--ap-hairline),0_2px_8px_rgba(0,0,0,.05)]",
  accent: "bg-surface shadow-[0_0_0_1.5px_var(--ap-primary),0_8px_24px_rgba(217,0,59,.12)]",
  alert: "bg-surface shadow-[0_0_0_1.5px_var(--ap-warning),0_8px_24px_rgba(184,110,0,.12)]",
  success: "bg-gain-tint text-gain-deep",
};
const PAD = { md: "p-4", sm: "px-3.5 py-3", none: "" } as const;

/**
 * Panel — the one container for grouped content. Every card, grey box and warning
 * box in the app is a Panel; nothing builds its own background, border or radius.
 *
 * tone
 *   sunken   grey fill: explanations, a group of facts, a choice to make
 *   warn     amber tint: something to know before going on
 *   outline  hairline border on white: a record or a summary (receipts, rules)
 *   raised   white with a soft shadow: a card you can tap (an Autopilot, a row that opens)
 *   accent   brand-red border: the one thing that needs you now (a request)
 *   alert    amber border: something went wrong and needs a look (margin)
 *   success  green tint: it worked
 * pad      md 16 px · sm 14/12 px (a note inside a step) · none (lists bring their own rows)
 */
export function Panel({
  tone = "sunken",
  pad = "md",
  as: Tag = "div",
  interactive = false,
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & {
  tone?: PanelTone;
  pad?: keyof typeof PAD;
  as?: ElementType;
  /** A panel that is itself a button or link: full width, left-aligned, pressed state. */
  interactive?: boolean;
  children: ReactNode;
} & Record<string, unknown>) {
  const press = interactive ? "block w-full text-left transition-colors active:bg-surface-sunken" : "";
  return (
    <Tag className={`rounded-card ${TONE[tone]} ${PAD[pad]} ${press} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
