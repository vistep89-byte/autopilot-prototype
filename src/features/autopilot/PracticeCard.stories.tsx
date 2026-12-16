import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { initialState } from "@/sim/presets";
import { NOW } from "./fixtures";
import { PracticeCard } from "./PracticeCard";

/** Practice money first: how many days it has traded, and the way to real money when it’s ready. */
const meta = preview.meta({ title: "Organisms/Autopilot/PracticeCard", component: PracticeCard, parameters: { parts: ["PracticeCard"] } });
export default meta;

const nova = () => initialState("several", NOW).autopilots.find((a) => a.mandate.mode === "demo")!;
export const Day3 = meta.story({ name: "Day 3", render: () => <PracticeCard a={nova()} days={3} onGoLive={fn()} /> });
export const Ready = meta.story({ name: "Ready for real money", render: () => <PracticeCard a={nova()} days={21} onGoLive={fn()} /> });
