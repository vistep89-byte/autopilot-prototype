import preview from "../../../.storybook/preview";
import { PnlChart, type PnlPoint } from "./PnlChart";

const DAY = 86_400_000;
const START = Date.UTC(2026, 10, 24);
const VALUES = [0, 4, 9, 6, 2, -6, -11, -4, 3, 8, 6, 14, 22, 31, 40, 37, 33, 36, 46.2];
const POINTS: PnlPoint[] = VALUES.map((v, i) => ({ t: START + i * DAY, v }));

const meta = preview.meta({
  title: "Organisms/PnlChart",
  component: PnlChart,
  parameters: { parts: ["PnlChart"], rules: { do: ["Draw from zero: green above, red below.", "Let a finger read any point; mirror it in the big number."], dont: ["Draw a stop level that falls far off the scale.", "Show an example line in colour, or with a € scale: it is a shape, not a result."] } },
  args: { points: POINTS, height: 220, axis: "left" },
});
export default meta;

export const Playground = meta.story({});
export const WithStop = meta.story({ name: "With the stop level in view", args: { points: VALUES.map((v, i) => ({ t: START + i * DAY, v: v - 30 })), stopAt: -60 } });
export const Example = meta.story({
  name: "Before the first trade",
  args: { points: [0, 36, 16, 60, 32, -24, -10, 44, 24, 68, 40, 52].map((v, i) => ({ t: START + i * DAY, v })), stopAt: -200, example: "Example. Yours starts with its first trade." },
});
