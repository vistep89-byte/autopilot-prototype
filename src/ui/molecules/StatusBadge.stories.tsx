import preview from "../../../.storybook/preview";
import { StatusBadge } from "./StatusBadge";

const meta = preview.meta({
  title: "Molecules/StatusBadge",
  component: StatusBadge,
  parameters: { parts: ["StatusBadge"], rules: { do: ["Say the state in words; the dot only repeats it."], dont: ["Show the dot alone."] } },
  args: { state: "live", children: "Trading · Real money" },
  argTypes: { state: { control: "inline-radio", options: ["live", "held", "off"] } },
});
export default meta;

export const Playground = meta.story({});
export const States = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <StatusBadge state="live">Trading · Real money</StatusBadge>
      <StatusBadge state="held">Paused by the broker</StatusBadge>
      <StatusBadge state="off">Stopped</StatusBadge>
    </div>
  ),
});
