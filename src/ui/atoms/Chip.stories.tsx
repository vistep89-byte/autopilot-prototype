import { useState } from "react";
import preview from "../../../.storybook/preview";
import { Chip } from "./Chip";

const meta = preview.meta({
  title: "Atoms/Chip",
  component: Chip,
  parameters: { parts: ["Chip"], rules: { do: ["Use for picking several from a set: markets."], dont: ["Use for one-of-many: that is Segmented or OptionCard."] } },
  args: { label: "EURUSD", selected: true, onToggle: () => {} },
});
export default meta;

export const Playground = meta.story({});
export const States = meta.story({
  render: function Render() {
    const [on, setOn] = useState(["EURUSD"]);
    const t = (id: string) => setOn((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
    return (
      <div className="flex flex-wrap gap-2">
        <Chip label="EURUSD" selected={on.includes("EURUSD")} onToggle={() => t("EURUSD")} />
        <Chip label="XAUUSD" badge="Gold" selected={on.includes("XAUUSD")} onToggle={() => t("XAUUSD")} />
        <Chip label="US500" badge="S&P 500" selected={on.includes("US500")} onToggle={() => t("US500")} />
        <Chip label="BTCUSD" badge="Bitcoin" disabled selected={false} onToggle={() => {}} />
      </div>
    );
  },
});
