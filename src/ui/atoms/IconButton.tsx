import type { ButtonHTMLAttributes, ReactNode } from "react";

/** IconButton — a 44 pt tap target around one icon (nav bar actions, close). Needs an aria-label. */
export function IconButton({ label, children, tone = "strong", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "strong" | "muted"; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} className={`grid size-11 shrink-0 place-items-center active:opacity-60 ${tone === "muted" ? "text-ink-muted" : "text-ink-strong"} ${className}`} {...rest}>
      {children}
    </button>
  );
}
