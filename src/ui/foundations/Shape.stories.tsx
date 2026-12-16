import preview from "../../../.storybook/preview";
import { Text } from "@/ui/atoms/Text";

/**
 * Three radii and an 4-pt spacing grid. Screens keep a 20 pt side margin; groups are 24 pt apart;
 * every tap target is at least 44 × 44 pt.
 */
const meta = preview.meta({ title: "Foundations/Shape and space", parameters: { layout: "padded" } });
export default meta;

export const Radius = meta.story({
  render: () => (
    <ul className="grid grid-cols-3 gap-4">
      {[
        ["rounded-card", "16 px", "Cards, panels"],
        ["rounded-tile", "12 px", "Tiles and fields inside a card"],
        ["rounded-full", "pill", "Buttons, chips, tags"],
      ].map(([c, v, use]) => (
        <li key={c} className="flex flex-col gap-2">
          <span className={`h-20 bg-surface-sunken ring-1 ring-inset ring-hairline ${c}`} />
          <Text as="code" variant="caption" tone="strong">{c} · {v}</Text>
          <Text variant="micro" tone="muted" leading="snug">{use}</Text>
        </li>
      ))}
    </ul>
  ),
});

export const Spacing = meta.story({
  render: () => (
    <ul className="space-y-2">
      {[
        [4, "Icon to its label"],
        [8, "Inside a row: chips, a pair of buttons"],
        [12, "Between lines in a card"],
        [16, "Card padding"],
        [20, "Screen side margin"],
        [24, "Between groups on a screen"],
        [44, "Smallest tap target"],
      ].map(([px, use]) => (
        <li key={px} className="flex items-center gap-4">
          <span className="h-3 rounded-sm bg-primary" style={{ width: px as number }} />
          <Text as="span" variant="caption" tone="strong" numeric className="w-12">{px} pt</Text>
          <Text as="span" variant="caption" tone="muted">{use}</Text>
        </li>
      ))}
    </ul>
  ),
});
