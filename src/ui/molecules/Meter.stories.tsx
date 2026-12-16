import preview from "../../../.storybook/preview";
import { Meter } from "./Meter";

const meta = preview.meta({
  title: "Molecules/Meter",
  component: Meter,
  parameters: { parts: ["Meter"], rules: { do: ["Show what is still free, with the figure beside it."], dont: ["Colour it red before the limit is reached."] } },
  args: { label: "Left to lose today", value: 18, max: 30, right: "€18 of €30" },
});
export default meta;

export const Playground = meta.story({});
