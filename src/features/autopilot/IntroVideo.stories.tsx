import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { IntroVideo } from "./IntroVideo";

/** The one-minute explainer, opened from the first-visit screen. */
const meta = preview.meta({ title: "Organisms/Autopilot/IntroVideo", component: IntroVideo, parameters: { frame: true, parts: ["IntroVideo"] } });
export default meta;

export const Open = meta.story({ args: { open: true, onClose: fn() } });
