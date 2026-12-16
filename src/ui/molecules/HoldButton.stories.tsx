import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { HoldButton } from "./HoldButton";

const meta = preview.meta({
  title: "Molecules/HoldButton",
  component: HoldButton,
  parameters: { parts: ["HoldButton"], rules: { do: ["Use for the one moment that hands over control."], dont: ["Use for everyday actions: friction only where it protects."] } },
  args: { label: "Hold to start", holdingLabel: "Keep holding…", onComplete: fn() },
});
export default meta;

export const Playground = meta.story({});
export const Disabled = meta.story({ args: { disabled: true } });
