import { useState } from "react";
import preview from "../../../.storybook/preview";
import { AmountStepper } from "./AmountStepper";

const meta = preview.meta({
  title: "Molecules/AmountStepper",
  component: AmountStepper,
  parameters: { parts: ["AmountStepper"], rules: { do: ["Step in round amounts the client can check in their head."], dont: ["Let it go past the wallet: max is what they have."] } },
});
export default meta;

export const Interactive = meta.story({
  render: function Render() {
    const [v, setV] = useState(1000);
    return <AmountStepper label="Money for Autopilot" value={v} min={100} max={2450} step={100} onChange={setV} />;
  },
});
