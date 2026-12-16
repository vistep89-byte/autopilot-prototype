import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Text } from "./Text";
import { TextButton } from "./TextButton";

const meta = preview.meta({
  title: "Atoms/TextButton",
  component: TextButton,
  parameters: { parts: ["TextButton"], rules: { do: ["Use for a secondary action next to what it acts on: “Change”, “Why this trade?”."], dont: ["Make it the only way forward: that is a Button."] } },
  args: { children: "Why this trade?", onClick: fn() },
  argTypes: { size: { control: "inline-radio", options: ["body", "caption", "nav"] } },
});
export default meta;

export const Playground = meta.story({});
export const Sizes = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <TextButton>Why this trade?</TextButton>
      <TextButton size="caption">Transaction history</TextButton>
      <div className="flex w-full items-center justify-between rounded-tile bg-surface-sunken pl-4">
        <Text as="span" variant="body-lg" tone="strong" weight="semibold">Sheet title</Text>
        <TextButton size="nav">Done</TextButton>
      </div>
    </div>
  ),
});
