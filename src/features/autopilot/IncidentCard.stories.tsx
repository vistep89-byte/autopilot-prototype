import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import type { PresetName } from "@/sim/types";
import { atlas } from "./fixtures";
import { IncidentCard } from "./IncidentCard";

/** When something goes wrong or is out of the ordinary: what happened, what it did about it, what the client can do. */
const meta = preview.meta({
  title: "Organisms/Autopilot/IncidentCard",
  component: IncidentCard,
  parameters: { parts: ["IncidentCard"], rules: { do: ["Say what it already did before asking for anything."], dont: ["Blame the client or the market in the words."] } },
});
export default meta;

const show = (p: PresetName) =>
  function Incident() {
    return <IncidentCard a={atlas(p)} onRules={fn()} />;
  };
export const CantAct = meta.story({ name: "Can’t act within limits", render: show("stuck") });
export const Margin = meta.story({ name: "Margin call", render: show("margin") });
export const Rejected = meta.story({ name: "Order rejected", render: show("rejected") });
export const MarketClosed = meta.story({ name: "Market closed", render: show("closed") });
export const PartFilled = meta.story({ name: "Part filled", render: show("partial") });
export const Offline = meta.story({ name: "Offline", render: show("offline") });
export const ModelUpdate = meta.story({ name: "A new version of the AI", render: show("update") });
