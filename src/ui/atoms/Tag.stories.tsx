import preview from "../../../.storybook/preview";
import { Tag } from "./Tag";

const meta = preview.meta({
  title: "Atoms/Tag",
  component: Tag,
  parameters: { parts: ["Tag"], rules: { do: ["Keep it to a word or two."], dont: ["Make it tappable: a Tag is a label, a Chip is a choice."] } },
  args: { children: "Closed by you" },
  argTypes: { tone: { control: "inline-radio", options: ["neutral", "primary", "gain", "warn"] }, size: { control: "inline-radio", options: ["sm", "md"] } },
});
export default meta;

export const Playground = meta.story({});
export const Tones = meta.story({
  render: () => (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2"><Tag>Sample</Tag><Tag tone="primary">New</Tag><Tag tone="gain">Within plan</Tag><Tag tone="warn">Margin</Tag></div>
      <div className="flex flex-wrap gap-2"><Tag size="md">Holds trades 1–5 days</Tag><Tag size="md" tone="warn">Offline</Tag></div>
    </div>
  ),
});
