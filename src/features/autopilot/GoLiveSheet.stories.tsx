import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { WithPreset } from "./fixtures";
import { GoLiveSheet } from "./GoLiveSheet";

/** From practice to real money: how much, the checks still to do, and a hold to confirm. */
const meta = preview.meta({ title: "Organisms/Autopilot/GoLiveSheet", component: GoLiveSheet, parameters: { frame: true, parts: ["GoLiveSheet"] } });
export default meta;

export const GoLive = meta.story({
  name: "Go live",
  render: () => (
    <WithPreset preset="several">
      {(s) => {
        const a = s.autopilots.find((x) => x.mandate.mode === "demo");
        return a ? <GoLiveSheet a={a} open onClose={fn()} /> : null;
      }}
    </WithPreset>
  ),
});
