import preview from "../../../.storybook/preview";
import { TimelineItem } from "./Timeline";
import { Text } from "@/ui/atoms/Text";

const meta = preview.meta({
  title: "Molecules/Timeline",
  component: TimelineItem,
  parameters: { parts: ["TimelineItem"], rules: { do: ["Mark what’s next with the hollow dot."], dont: ["Draw the line past the last dot."] } },
});
export default meta;

export const Feed = meta.story({
  render: () => (
    <ul>
      {([
        ["primary", "Bought USDJPY. €9.30 at risk.", "14:02"],
        ["muted", "Closed EURUSD at take-profit. +€12.40.", "11:30"],
        ["next", "Next check at 15:30.", ""],
      ] as const).map(([dot, text, time], i, all) => (
        <TimelineItem key={text} dot={dot} last={i === all.length - 1} y={10.5} className="pb-4">
          <Text variant="body" tone="default">{text}</Text>
          {time && <Text variant="caption" tone="muted">{time}</Text>}
        </TimelineItem>
      ))}
    </ul>
  ),
});
