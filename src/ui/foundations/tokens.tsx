"use client";
import { useSyncExternalStore } from "react";
import { Text } from "@/ui/atoms/Text";

/** Reads a CSS custom property from the page, so the docs show the value the app really uses. */
const still = () => () => {};
export function useToken(name: string) {
  return useSyncExternalStore(still, () => getComputedStyle(document.documentElement).getPropertyValue(name).trim(), () => "");
}

function lum(hex: string) {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m || m.length < 3) return null;
  const [r, g, b] = m.slice(0, 3).map((x) => {
    const c = parseInt(x, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG contrast between two hex colours, or null when one isn't hex. */
export function contrast(a: string, b: string) {
  const la = lum(a);
  const lb = lum(b);
  if (la == null || lb == null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function Swatch({ token, role, text }: { token: string; role: string; text?: boolean }) {
  const v = useToken(token);
  const c = contrast(v, "#ffffff");
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="size-11 shrink-0 rounded-tile ring-1 ring-inset ring-hairline" style={{ background: `var(${token})` }} />
      <span className="min-w-0 flex-1">
        <Text as="code" variant="caption" tone="strong" className="block">{token}</Text>
        <Text variant="caption" tone="muted" leading="snug">{role}</Text>
      </span>
      <span className="w-24 shrink-0 text-right">
        <Text as="span" variant="caption" tone="strong" numeric className="block">{v}</Text>
        {text && c && (
          <Text as="span" variant="micro" numeric tone={c >= 4.5 ? "gain" : "loss"} className="block">
            {c.toFixed(1)}:1 on white {c >= 4.5 ? "AA" : "large only"}
          </Text>
        )}
      </span>
    </li>
  );
}
