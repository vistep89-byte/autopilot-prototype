import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atlas } from "./fixtures";
import { WhySheet } from "./WhySheet";

/** Why this trade: the reason, what’s at risk, the exit plan, what would prove it wrong. With an override for an open trade. */
const meta = preview.meta({ title: "Organisms/Autopilot/WhySheet", component: WhySheet, parameters: { frame: true, parts: ["WhySheet"] } });
export default meta;

export const OpenTrade = meta.story({
  name: "Open trade, with override",
  render: () => {
    const a = atlas();
    const t = a.trades.find((x) => !x.closedAt)!;
    return <WhySheet open onClose={fn()} why={t.why} trade={t} name="Atlas" onCloseTrade={fn()} />;
  },
});
export const ClosedTrade = meta.story({
  name: "Closed trade",
  render: () => {
    const a = atlas();
    const t = a.trades.find((x) => x.closedAt)!;
    return <WhySheet open onClose={fn()} why={t.why} trade={t} name="Atlas" />;
  },
});
