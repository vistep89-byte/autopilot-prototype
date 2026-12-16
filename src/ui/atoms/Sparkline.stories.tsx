import preview from "../../../.storybook/preview";
import { Sparkline } from "./charts";

const meta = preview.meta({
  title: "Atoms/Sparkline",
  component: Sparkline,
  parameters: { parts: ["Sparkline"], rules: { do: ["Use on a list card, drawn like the big chart."], dont: ["Add axes or figures: the card already shows the number."] } },
  args: { values: [0, 6.2, -3.4, 12.4, 2.8, -9.6, 11.4, 21.8, 9.4, 27.2, 37.4, 30.2, 46.2] },
});
export default meta;

export const Playground = meta.story({});
export const Shapes = meta.story({
  render: () => (
    <div className="flex gap-6">
      <Sparkline values={[0, 4, 9, 7, 14, 21]} />
      <Sparkline values={[0, -4, 2, -9, -14, -12]} />
      <Sparkline values={[0, 6, -3, 12, -9, 4]} />
    </div>
  ),
});
