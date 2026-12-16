import { useState } from "react";
import preview from "../../../.storybook/preview";
import { Toggle } from "./Toggle";

const meta = preview.meta({
  title: "Atoms/Toggle",
  component: Toggle,
  parameters: { parts: ["Toggle"], rules: { do: ["Use inside a ToggleRow, with the label beside it."], dont: ["Use for an action that needs confirming: a switch takes effect at once."] } },
  args: { label: "Lock in profits", checked: true, onChange: () => {} },
});
export default meta;

export const Playground = meta.story({});
export const Interactive = meta.story({
  render: function Render() {
    const [v, setV] = useState(true);
    return <Toggle label="Lock in profits" checked={v} onChange={setV} />;
  },
});
