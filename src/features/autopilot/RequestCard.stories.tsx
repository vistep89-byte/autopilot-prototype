import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atlas } from "./fixtures";
import { RequestCard } from "./RequestCard";

/** "I'm planning to…": the one thing that needs the client now. What, how much at risk, why, and two answers. */
const meta = preview.meta({
  title: "Organisms/Autopilot/RequestCard",
  component: RequestCard,
  parameters: { parts: ["RequestCard"], rules: { do: ["Show what’s at risk before the reason.", "Keep Approve and Decline the same size."], dont: ["Approve on a timer or by default."] } },
});
export default meta;

export const Waiting = meta.story({ render: () => { const a = atlas(); return <RequestCard a={a} r={a.request!} onWhy={fn()} />; } });
