import { Text } from "@/ui/atoms/Text";
import type { ReactNode } from "react";

/**
 * SectionHeader — small grey capitals above a group: "WHEN IT TRADES", "QUESTIONS PEOPLE ASK".
 * The iOS grouped-list header, and the one heading inside a screen. Takes an optional action on the right
 * ("Show all", "Change").
 */
export function SectionHeader({ children, right, as: Tag = "h2", className = "" }: { children: ReactNode; right?: ReactNode; as?: "h2" | "h3"; className?: string }) {
  const gap = /\b(mb|my|pb)-/.test(className) ? "" : "mb-2";
  return (
    <div className={`${gap} flex items-baseline justify-between gap-3 ${className}`}>
      <Text as={Tag} variant="overline">{children}</Text>
      {right}
    </div>
  );
}
