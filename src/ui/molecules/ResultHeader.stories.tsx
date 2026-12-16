import preview from "../../../.storybook/preview";
import { Change, ResultHeader } from "./ResultHeader";

const meta = preview.meta({
  title: "Molecules/ResultHeader",
  component: ResultHeader,
  subcomponents: { Change },
  parameters: {
    parts: ["ResultHeader", "Change"],
    rules: { do: ["Use once per screen, at the top.", "Say what the number is: after fees, real or practice money."], dont: ["Colour the big number green.", "Add a second big number on the same screen."] },
  },
  args: { label: "Result after fees", value: 46.2, percent: 4.6, sub: <Change value={34.8} period="past week" /> },
  argTypes: { align: { control: "inline-radio", options: ["start", "center"] } },
});
export default meta;

export const Playground = meta.story({});
export const Down = meta.story({ name: "Below zero", args: { value: -15.1, percent: -1.5, sub: <Change value={-11.35} period="past week" /> } });
export const ListTotal = meta.story({ name: "Without a return (the list)", args: { label: "Real money, result after fees", percent: undefined } });
export const Centered = meta.story({ name: "Centred (a sheet)", args: { align: "center", label: "This week", sub: undefined } });
