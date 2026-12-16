import { textStyle } from "./Text";
import type { ReactNode } from "react";

/**
 * Tag — a small label on a card or row: "Sample", "New", a leverage cap.
 * tone  neutral (grey) · primary (brand red) · gain (green) · warn (amber)
 * size  sm (micro, on a row) · md (caption, a card's status)
 */
export function Tag({ tone = "neutral", size = "sm", children, className = "" }: { tone?: "neutral" | "primary" | "gain" | "warn"; size?: "sm" | "md"; children: ReactNode; className?: string }) {
  const t = {
    neutral: "bg-surface-muted text-ink",
    primary: "bg-primary text-white",
    gain: "bg-gain-tint text-gain",
    warn: "bg-warn-tint text-warn",
  }[tone];
  return <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full ${size === "md" ? `px-2.5 py-0.5 ${textStyle({ variant: "caption" })}` : `px-2 py-0.5 ${textStyle({ variant: "micro", weight: "medium" })}`} ${t} ${className}`}>{children}</span>;
}
