import preview from "../../../.storybook/preview";
import { RiskNote } from "./RiskNote";

const meta = preview.meta({
  title: "Molecules/RiskNote",
  component: RiskNote,
  parameters: { parts: ["RiskNote"], rules: { do: ["End every trading screen with it."], dont: ["Hide it behind an icon."] } },
});
export default meta;

export const Playground = meta.story({});
