import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atlas } from "./fixtures";
import { AwayCard } from "./AwayCard";

/** While you were away: what happened since the last visit, in one card, with the way to the weekly summary. */
const meta = preview.meta({ title: "Organisms/Autopilot/AwayCard", component: AwayCard, parameters: { parts: ["AwayCard"] } });
export default meta;

export const Away = meta.story({ name: "Back after a few days", render: () => <AwayCard a={atlas("away")} onWeek={fn()} /> });
