import { Text } from "@/ui/atoms/Text";
import type { ReactNode } from "react";
import { IconInfo, IconRisk } from "@/ui/atoms/icons";
import { Panel } from "@/ui/atoms/Panel";

/**
 * Notice — a short message with an icon, on a tinted background.
 * For a line under a control, with no background, use <Hint>: same tones, same icons.
 *
 * tone    warn (amber, risk icon): read this before going on
 *         info (grey, info icon): good to know
 * size    md: a message on a screen or in a sheet · sm: a line inside a card (caption text, smaller box)
 * title   optional bold first line; without it the icon sits beside the text
 * action  optional buttons or a link under the text
 */
export function Notice({
  tone = "info",
  size = "md",
  title,
  children,
  action,
  role,
  className = "",
}: {
  tone?: "warn" | "info";
  size?: "md" | "sm";
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  role?: "status" | "alert" | "note";
  className?: string;
}) {
  const Icon = tone === "warn" ? IconRisk : IconInfo;
  const icon = <Icon size={size === "sm" ? 15 : 17} className={`shrink-0 ${tone === "warn" ? "text-warn" : "text-ink-muted"}`} />;
  const bg = tone === "warn" ? "bg-warn-tint" : "bg-surface-sunken";
  if (size === "sm")
    return (
      <Text role={role} variant="caption" tone="default" leading="snug" className={`flex items-start gap-1.5 rounded-tile px-3 py-2 ${bg} ${className}`}>
        <span className="mt-0.5">{icon}</span>
        <span className="min-w-0 flex-1">{children}</span>
      </Text>
    );
  return (
    <Panel tone={tone === "warn" ? "warn" : "sunken"} pad={title ? "md" : "sm"} role={role} className={className}>
      {title ? (
        <>
          <Text variant="body" tone="strong" weight="semibold" className="flex items-center gap-2">
            {icon} {title}
          </Text>
          {children && <Text as="div" variant="body" tone="default" leading="snug" className="mt-1.5">{children}</Text>}
        </>
      ) : (
        <Text as="div" variant="body" tone="default" leading="snug" className="flex items-start gap-2">
          <span className="mt-0.5">{icon}</span>
          <div className="min-w-0 flex-1">{children}</div>
        </Text>
      )}
      {action && <div className="mt-3">{action}</div>}
    </Panel>
  );
}
