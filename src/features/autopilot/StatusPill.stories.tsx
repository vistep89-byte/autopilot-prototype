import preview from "../../../.storybook/preview";
import { StatusPill } from "./StatusPill";

/** An Autopilot's state in words, on StatusBadge: running, paused, stopped, real money or practice. */
const meta = preview.meta({ title: "Organisms/Autopilot/StatusPill", component: StatusPill, parameters: { parts: ["StatusPill"] } });
export default meta;

export const States = meta.story({
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <StatusPill status="running" mode="live" />
      <StatusPill status="running" mode="demo" />
      <StatusPill status="paused" mode="live" />
      <StatusPill status="stopped" mode="live" />
    </div>
  ),
});
