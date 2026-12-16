import { CHARACTERS, COLORS } from "@/domain/identity";
import preview from "../../../.storybook/preview";
import { AutopilotAvatar } from "./AutopilotAvatar";

const meta = preview.meta({
  title: "Atoms/AutopilotAvatar",
  component: AutopilotAvatar,
  parameters: { parts: ["AutopilotAvatar"], rules: { do: ["Keep the look the client chose for good.", "Keep the face: same eyes, same place, on every shape."], dont: ["Tie its colour to results: a losing Autopilot doesn’t turn red."] } },
  args: { avatar: { character: 0, color: 0 }, size: 56 },
});
export default meta;

export const Playground = meta.story({});
export const All = meta.story({
  name: "6 shapes × 8 colours",
  render: () => (
    <div className="grid grid-cols-6 gap-3">
      {Array.from({ length: CHARACTERS.length * COLORS.length }, (_, i) => (
        <AutopilotAvatar key={i} avatar={{ character: i % CHARACTERS.length, color: Math.floor(i / CHARACTERS.length) }} size={40} />
      ))}
    </div>
  ),
});
export const Sizes = meta.story({
  name: "One face at every size",
  render: () => (
    <div className="flex items-end gap-4">
      {[72, 48, 40, 32, 28, 24].map((s) => <AutopilotAvatar key={s} avatar={{ character: 0, color: 0 }} size={s} />)}
    </div>
  ),
});
