import preview from "../../../.storybook/preview";
import { Text, type TextVariant } from "@/ui/atoms/Text";
import { useToken } from "./tokens";

/**
 * Nine sizes, SF Pro only, set by the `Text` atom and nowhere else.
 * Weight does the rest: light with tight tracking for titles and big numbers, semibold for emphasis.
 * The design-system check fails a screen that sets its own size, weight, line height or tracking.
 */
const meta = preview.meta({ title: "Foundations/Type", parameters: { layout: "padded" } });
export default meta;

const SCALE: [TextVariant, string, string][] = [
  ["display", "+€46.20", "The one big number on a screen"],
  ["hero", "By your rules", "The first-visit headline"],
  ["title", "Atlas", "Screen titles"],
  ["figure", "+4.6%", "The second figure beside the big number"],
  ["headline", "I’m planning to buy USDJPY", "Nav and sheet titles, what Autopilot says"],
  ["body-lg", "Trading hours", "List titles, buttons, values"],
  ["body", "It trades within your limits.", "Running text"],
  ["caption", "Starts 16 Dec", "Secondary lines, labels"],
  ["micro", "CFDs are complex instruments…", "Legal lines, badges, tab labels"],
];

function Row({ v, sample, use }: { v: TextVariant; sample: string; use: string }) {
  const size = useToken(`--text-${v}`);
  const lh = useToken(`--text-${v}--line-height`);
  return (
    <tr className="border-b border-hairline align-baseline">
      <td className="py-3 pr-4"><Text as="code" variant="caption" tone="strong">{v}</Text></td>
      <td className="py-3 pr-4"><Text as="span" variant="caption" tone="muted" numeric>{size} / {lh}</Text></td>
      <td className="py-3 pr-4"><Text as="span" variant={v} tone="strong">{sample}</Text></td>
      <td className="py-3"><Text as="span" variant="caption" tone="muted">{use}</Text></td>
    </tr>
  );
}

export const Scale = meta.story({
  render: () => (
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="border-b border-line">
          {["Style", "Size / line", "Sample", "Used for"].map((h) => (
            <th key={h} className="pb-2 pr-4"><Text as="span" variant="overline">{h}</Text></th>
          ))}
        </tr>
      </thead>
      <tbody>{SCALE.map(([v, s, u]) => <Row key={v} v={v} sample={s} use={u} />)}</tbody>
    </table>
  ),
});

export const Overline = meta.story({
  name: "Overline",
  render: () => (
    <div>
      <Text variant="overline">When it trades</Text>
      <Text variant="body" tone="default">Caption in small grey capitals: the label above a group. Comes from the same atom, so it can’t drift.</Text>
    </div>
  ),
});
