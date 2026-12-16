import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

export type TextVariant = "micro" | "caption" | "body" | "body-lg" | "headline" | "figure" | "title" | "hero" | "display" | "overline";
export type TextTone = "inherit" | "default" | "strong" | "muted" | "gain" | "loss" | "warn" | "link" | "primary" | "onColor";
export type TextWeight = "regular" | "medium" | "semibold" | "light";

const VARIANT: Record<TextVariant, string> = {
  micro: "text-micro",
  caption: "text-caption",
  body: "text-body",
  "body-lg": "text-body-lg",
  headline: "text-headline",
  figure: "text-figure font-light tracking-tight",
  title: "text-title font-light tracking-tight",
  hero: "text-hero font-light tracking-tight",
  display: "text-display font-light tracking-tight",
  overline: "text-caption uppercase tracking-[0.08em] text-ink-muted",
};
const TONE: Record<TextTone, string> = {
  inherit: "",
  default: "text-ink",
  strong: "text-ink-strong",
  muted: "text-ink-muted",
  gain: "text-gain",
  loss: "text-loss",
  warn: "text-warn",
  link: "text-link",
  primary: "text-primary",
  onColor: "text-white",
};
const WEIGHT: Record<TextWeight, string> = { regular: "font-normal", medium: "font-medium", semibold: "font-semibold", light: "font-light" };
const LEADING = { normal: "", snug: "leading-snug", tight: "leading-tight" } as const;

/** The classes for a text style, for the few places that style a native control (an input, a radio). */
export function textStyle({ variant, tone = "inherit", weight, numeric, voice, caps, leading = "normal" }: TextStyle = {}) {
  return [variant && VARIANT[variant], TONE[tone], weight && WEIGHT[weight], numeric && "tabular", voice && "voice", caps && "uppercase tracking-wide", LEADING[leading]].filter(Boolean).join(" ");
}

export type TextStyle = {
  variant?: TextVariant;
  tone?: TextTone;
  weight?: TextWeight;
  numeric?: boolean;
  voice?: boolean;
  caps?: boolean;
  leading?: keyof typeof LEADING;
};

type Props<E extends ElementType> = TextStyle & {
  as?: E;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<E>, "as" | "className" | "children">;

/**
 * Text — every word on every screen. The only place in the app that sets a type size, weight,
 * line height or text colour; screens and the other components say what a line is, not how it looks.
 *
 * variant  the nine text styles the broker's app uses (tokens in globals.css):
 *          micro 11 · caption 13 · body 15 · body-lg 17 · headline 20 · figure 24 · title 28 · hero 32 · display 34.
 *          figure, title, hero and display are light with tight tracking, as on iOS; the rest regular.
 *          overline: caption in small grey capitals, the label above a group.
 * tone     inherit (default: the colour around it) · default · strong · muted · gain · loss · warn · link · primary · onColor
 * weight   regular · medium · semibold (a heading inside a card, a button) · light
 * numeric  tabular figures, so amounts line up and don't jump when they change
 * voice    Atlas speaking: the same SF Pro, set a touch tighter
 * caps     small capitals with open tracking: the broker app's tab labels and the NEW badge
 * leading  normal (the token's) · snug (running text in a card) · tight (a figure on one line)
 * as       the element: p by default; span, h1–h3, dt, dd, li, label, a button or a Link
 * className layout only (margins, alignment, flex). The design-system check refuses type and colour here.
 */
export function Text<E extends ElementType = "p">({ as, variant, tone, weight, numeric, voice, caps, leading, className = "", children, ...rest }: Props<E>) {
  const Tag = (as ?? "p") as ElementType;
  const cls = `${textStyle({ variant, tone, weight, numeric, voice, caps, leading })} ${className}`.trim();
  return (
    <Tag className={cls || undefined} {...rest}>
      {children}
    </Tag>
  );
}
