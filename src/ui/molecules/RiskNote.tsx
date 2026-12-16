import { Text } from "@/ui/atoms/Text";
import { copy } from "@/content/copy";

/** The regulatory CFD warning, said plainly at the end of the screen instead of hidden behind an icon. */
export function RiskNote({ className = "" }: { className?: string }) {
  return <Text variant="micro" tone="muted" leading="snug" className={`text-center ${className}`}>{copy.riskShort}</Text>;
}
