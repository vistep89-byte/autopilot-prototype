import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atlas } from "./fixtures";
import { RulesSheet } from "./RulesSheet";

/** Change rules: setup’s own fields and words, on a running Autopilot. Every change waits a day before it applies. */
const meta = preview.meta({ title: "Organisms/Autopilot/RulesSheet", component: RulesSheet, parameters: { frame: true, parts: ["RulesSheet"] } });
export default meta;

export const Rules = meta.story({ render: () => <RulesSheet a={atlas()} open onClose={fn()} /> });
export const Limits = meta.story({ name: "Opened at the limits", render: () => <RulesSheet a={atlas()} open onClose={fn()} focus="limits" /> });
