import preview from "../../../.storybook/preview";
import { Hint } from "./Hint";

const meta = preview.meta({
  title: "Molecules/Hint",
  component: Hint,
  parameters: { parts: ["Hint"], rules: { do: ["Put it right under the control it explains."], dont: ["Give it a background: then it is a Notice."] } },
  args: { tone: "info", children: "60+ pairs. Open 24 hours, Monday to Friday." },
  argTypes: { tone: { control: "inline-radio", options: ["info", "warn", "success", "error"] }, size: { control: "inline-radio", options: ["caption", "body"] } },
});
export default meta;

export const Playground = meta.story({});
export const Tones = meta.story({
  render: () => (
    <div className="space-y-3">
      <Hint>60+ pairs. Open 24 hours, Monday to Friday.</Hint>
      <Hint tone="warn">The smallest Gold trade risks about €17.</Hint>
      <Hint tone="success">Checks done. Real money is open now.</Hint>
      <Hint tone="error" size="body">The floor has to be below the money you give it.</Hint>
    </div>
  ),
});
