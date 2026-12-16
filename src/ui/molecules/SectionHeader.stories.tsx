import preview from "../../../.storybook/preview";
import { SectionHeader } from "./Section";
import { TextButton } from "@/ui/atoms/TextButton";

const meta = preview.meta({
  title: "Molecules/SectionHeader",
  component: SectionHeader,
  parameters: { parts: ["SectionHeader"], rules: { do: ["Name the group in two to four words."], dont: ["Use it as a screen title: that is the NavBar."] } },
  args: { children: "What happens next" },
});
export default meta;

export const Playground = meta.story({});
export const WithAction = meta.story({ name: "With an action", args: { children: "Trades", right: <TextButton size="caption">Show all</TextButton> } });
