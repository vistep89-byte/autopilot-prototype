import { useState } from "react";
import preview from "../../../.storybook/preview";
import { PeriodPicker } from "./PeriodPicker";

const meta = preview.meta({
  title: "Molecules/PeriodPicker",
  component: PeriodPicker,
  parameters: { parts: ["PeriodPicker"], rules: { do: ["Put it right under the chart it controls."], dont: ["Use it for anything but a time range: that is Segmented."] } },
});
export default meta;

const OPTIONS = ["1D", "1W", "1M", "3M", "All"].map((id) => ({ id, label: id }));
export const Interactive = meta.story({
  render: function Render() {
    const [v, setV] = useState("All");
    return <PeriodPicker value={v} options={OPTIONS} onChange={setV} />;
  },
});
