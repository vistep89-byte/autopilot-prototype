import { textStyle } from "./Text";
import type { ButtonHTMLAttributes, ReactNode } from "react";

/** TextButton — a blue text action: "Show all", "Change", "Edit", "Why this trade?". No fill, no border.
 *  size nav: the action at the right of a sheet's title bar ("Done"), with a 44 pt target. Same 17 px as the title but
 *  regular weight, so the title stays the one bold thing in the bar. */
export function TextButton({ children, size = "body", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { size?: "body" | "caption" | "nav"; children: ReactNode }) {
  return (
    <button type="button" className={`inline-flex shrink-0 items-center gap-1 ${textStyle({ variant: size === "nav" ? "body-lg" : size, tone: "link" })} ${size === "nav" ? "h-11 px-3" : ""} active:opacity-60 ${className}`} {...rest}>
      {children}
    </button>
  );
}
