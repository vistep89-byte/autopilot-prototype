import preview from "../../../.storybook/preview";
import { CoachMark } from "./CoachMark";

const meta = preview.meta({
  title: "Molecules/CoachMark",
  component: CoachMark,
  parameters: { frame: true, parts: ["CoachMark"], rules: { do: ["Show it once, on the first visit."], dont: ["Block the app: no modal, no dimming."] } },
});
export default meta;

export const FirstVisit = meta.story({ name: "First visit", render: () => <div className="relative h-[844px]"><CoachMark /></div> });
