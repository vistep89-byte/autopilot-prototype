import preview from "../../../.storybook/preview";
import { WithPreset } from "./fixtures";
import { HaltBanner } from "./HaltBanner";

/** The broker’s own pause, above every Autopilot: why, since when, and what still works. The one dark banner in the app. */
const meta = preview.meta({ title: "Organisms/Autopilot/HaltBanner", component: HaltBanner, parameters: { parts: ["HaltBanner"] } });
export default meta;

export const Halted = meta.story({ name: "The broker paused all Autopilots", render: () => <WithPreset preset="halted">{(s) => (s.halt ? <HaltBanner /> : null)}</WithPreset> });
export const Compact = meta.story({ render: () => <WithPreset preset="halted">{(s) => (s.halt ? <HaltBanner compact /> : null)}</WithPreset> });
