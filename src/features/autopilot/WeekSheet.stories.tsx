import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atlas } from "./fixtures";
import { WeekSheet } from "./WeekSheet";

/** The weekly summary: the week’s result, its trades, and one thing to look at. */
const meta = preview.meta({ title: "Organisms/Autopilot/WeekSheet", component: WeekSheet, parameters: { frame: true, parts: ["WeekSheet"] } });
export default meta;

export const Week = meta.story({ render: () => <WeekSheet a={atlas("one")} open onClose={fn()} onRules={fn()} /> });
