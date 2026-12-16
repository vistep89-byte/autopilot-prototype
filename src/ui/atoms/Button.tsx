import { textStyle } from "./Text";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { IconArrowRight } from "@/ui/atoms/icons";

type Variant = "primary" | "secondary" | "dark" | "outline" | "ghost" | "danger-outline";

const styles: Record<Variant, string> = {
  primary:
    "bg-primary text-white active:bg-primary-pressed disabled:bg-primary-disabled disabled:text-white",
  secondary: "bg-surface-muted text-ink-strong active:bg-surface-pressed disabled:text-ink-muted",
  dark: "bg-ink-strong text-white active:opacity-85 disabled:opacity-40",
  outline: "bg-surface text-ink-strong ring-1 ring-inset ring-line active:bg-surface-sunken",
  ghost: "bg-transparent text-ink-strong active:bg-surface-sunken",
  "danger-outline": "bg-surface text-primary ring-1 ring-inset ring-primary active:bg-primary-tint",
};

/**
 * Button — every pill-shaped action in the app.
 *
 * variant  primary (brand red: the step forward) · secondary (grey) · dark (near-black: a choice inside a card)
 *          outline (white with a border) · ghost (text only, full width) · danger-outline (stop, close)
 * size     lg 56 px (the screen's main action) · md 48 px (actions in a card or sheet) · sm 40 px (inline choices)
 * Full width by default; put two in a grid or flex row to split them.
 */
export function Button({
  variant = "primary",
  arrow = false,
  size = "lg",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  arrow?: boolean;
  size?: "lg" | "md" | "sm";
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`relative inline-flex w-full select-none items-center justify-center gap-2 rounded-full transition-[background-color,transform] duration-150 active:scale-[0.985] disabled:active:scale-100 ${
        size === "lg" ? "h-14" : size === "md" ? "h-12 px-4" : "h-10 px-4"} ${textStyle({ variant: size === "sm" ? "body" : "body-lg", weight: "regular" })
      } ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
      {arrow && <IconArrowRight size={20} className="absolute right-6" />}
    </button>
  );
}

/** ButtonStatus — sits where the buttons were once they are answered ("Declined", "Sending…"). Same size, not tappable. */
export function ButtonStatus({ size = "md", children, className = "" }: { size?: "lg" | "md" | "sm"; children: ReactNode; className?: string }) {
  return (
    <p
      role="status"
      className={`flex items-center justify-center gap-2 rounded-full bg-surface-muted px-4 text-center ${textStyle({ variant: size === "lg" ? "body-lg" : "body", tone: "strong", leading: "snug" })} ${
        size === "lg" ? "min-h-14" : size === "md" ? "min-h-12" : "min-h-10"
      } ${className}`}
    >
      {children}
    </p>
  );
}
