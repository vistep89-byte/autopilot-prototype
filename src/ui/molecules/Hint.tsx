import { Text, type TextTone } from "@/ui/atoms/Text";
import type { ReactNode } from "react";
import { IconCheck, IconInfo, IconRisk } from "@/ui/atoms/icons";

const TONES = {
  info: { Icon: IconInfo, icon: "text-ink-muted", text: "muted" },
  warn: { Icon: IconRisk, icon: "text-warn", text: "default" },
  success: { Icon: IconCheck, icon: "text-gain", text: "gain" },
  error: { Icon: IconRisk, icon: "text-loss", text: "loss" },
} as const satisfies Record<string, { Icon: unknown; icon: string; text: TextTone }>;

/**
 * Hint — one line of help that belongs to a control or a group on the screen. No background.
 *
 * Messages come in two shapes and share one set of tones:
 *   <Notice> has a background: it is about the whole step or screen, or asks you to act.
 *   <Hint>   has none: it sits under the thing it explains (a group of chips, a choice, a field).
 *
 * tone    info    grey info icon, grey text: good to know           (same icon as Notice info)
 *         warn    amber risk icon, dark text: read this before going on  (same icon as Notice warn)
 *         success green check, green text: something just worked
 *         error   red risk icon, red text: this answer can't be used yet
 * size    caption (default) under a control · body when it stands alone in a step
 * icon    replaces the tone's icon when the subject has its own (a shield for protection)
 */
export function Hint({
  tone = "info",
  size = "caption",
  icon,
  role,
  className = "",
  children,
}: {
  tone?: keyof typeof TONES;
  size?: "caption" | "body";
  icon?: ReactNode;
  role?: "status" | "alert" | "note";
  className?: string;
  children: ReactNode;
}) {
  const t = TONES[tone];
  const px = size === "body" ? 17 : 16;
  return (
    <Text role={role ?? (tone === "error" ? "alert" : undefined)} variant={size} tone={t.text} leading="snug" className={`flex items-start gap-2 ${className}`}>
      <span className={`mt-px shrink-0 ${t.icon}`}>{icon ?? <t.Icon size={px} />}</span>
      <span className="min-w-0 flex-1">{children}</span>
    </Text>
  );
}
