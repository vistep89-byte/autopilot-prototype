import preview from "../../../.storybook/preview";
import { WithPreset } from "./fixtures";
import { TradeNotes } from "./TradeNotes";

/** Notes on a trade: the client says what they think in their own words; Autopilot turns it into a rule they approve. */
const meta = preview.meta({ title: "Organisms/Autopilot/TradeNotes", component: TradeNotes, parameters: { parts: ["TradeNotes"] } });
export default meta;

export const OnATrade = meta.story({
  name: "On a closed trade",
  render: () => (
    <WithPreset preset="one">
      {(s) => {
        const a = s.autopilots[0];
        const t = a?.trades.find((x) => x.closedAt);
        return a && t ? <TradeNotes apId={a.id} tradeId={t.id} name={a.identity.name} /> : null;
      }}
    </WithPreset>
  ),
});
