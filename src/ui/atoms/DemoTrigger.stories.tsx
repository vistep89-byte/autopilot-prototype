import preview from "../../../.storybook/preview";
import { DemoTrigger } from "./DemoTrigger";
import { Text } from "./Text";

const meta = preview.meta({
  title: "Atoms/DemoTrigger",
  component: DemoTrigger,
  parameters: { parts: ["DemoTrigger"], rules: { do: ["Wrap the client’s name in the home header, nothing else."], dont: ["Show it to a client: it’s a reviewer shortcut, invisible otherwise."] } },
  args: { label: "Open demo controls", children: <Text as="span" variant="headline" tone="strong">Alex Morgan</Text> },
});
export default meta;

export const Playground = meta.story({});
