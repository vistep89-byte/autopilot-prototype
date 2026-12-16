import preview from "../../../.storybook/preview";
import { StepProgress } from "./StepProgress";

const meta = preview.meta({
  title: "Atoms/StepProgress",
  component: StepProgress,
  parameters: { parts: ["StepProgress"], rules: { do: ["Let a done segment take the client back to its step."], dont: ["Half-fill the current step: it reads as half done."] } },
  args: { total: 6, current: 2 },
});
export default meta;

export const Playground = meta.story({});
export const States = meta.story({ render: () => <div className="space-y-3">{[0, 2, 5].map((c) => <StepProgress key={c} total={6} current={c} />)}</div> });
