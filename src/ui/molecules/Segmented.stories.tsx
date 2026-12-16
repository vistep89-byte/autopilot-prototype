import { useState } from "react";
import preview from "../../../.storybook/preview";
import { Segmented } from "./Segmented";

const meta = preview.meta({
  title: "Molecules/Segmented",
  component: Segmented,
  parameters: { parts: ["Segmented"], rules: { do: ["Use for two to four short, equal choices."], dont: ["Use when each choice needs a sentence: that is OptionCard."] } },
});
export default meta;

export const Interactive = meta.story({
  render: function Render() {
    const [v, setV] = useState<"demo" | "live">("demo");
    return <Segmented label="Account" value={v} onChange={setV} options={[{ value: "demo", label: "Practice", sub: "Recommended" }, { value: "live", label: "Real money", sub: "From your wallet" }]} />;
  },
});
