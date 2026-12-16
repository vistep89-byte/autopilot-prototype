import preview from "../../../.storybook/preview";
import { IconButton } from "./IconButton";
import { IconClose, IconPlus, IconShield } from "./icons";

const meta = preview.meta({
  title: "Atoms/IconButton",
  component: IconButton,
  parameters: { parts: ["IconButton"], rules: { do: ["Give it a label: VoiceOver reads it.", "Keep it in the nav bar or a card’s corner."], dont: ["Shrink the 44 pt target to fit a tight row."] } },
  args: { label: "Add", children: <IconPlus size={22} /> },
});
export default meta;

export const Playground = meta.story({});
export const Set = meta.story({
  name: "In a nav bar",
  render: () => (
    <div className="flex gap-2">
      <IconButton label="Control center"><IconShield size={22} /></IconButton>
      <IconButton label="New Autopilot"><IconPlus size={22} /></IconButton>
      <IconButton label="Close"><IconClose size={22} /></IconButton>
      <IconButton label="Hide" tone="muted"><IconClose size={18} /></IconButton>
    </div>
  ),
});
