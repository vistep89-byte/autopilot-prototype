import preview from "../../../.storybook/preview";
import { IntroDemo } from "./IntroDemo";

/** On the first visit: a short, looping example of a request and its answer, before anything is set up. */
const meta = preview.meta({ title: "Organisms/Autopilot/IntroDemo", component: IntroDemo, parameters: { parts: ["IntroDemo"] } });
export default meta;

export const Loop = meta.story({});
