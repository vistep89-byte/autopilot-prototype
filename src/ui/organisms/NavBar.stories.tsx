import preview from "../../../.storybook/preview";
import { NavBar } from "./NavBar";
import { IconButton } from "@/ui/atoms/IconButton";
import { IconPlus, IconShield } from "@/ui/atoms/icons";

const meta = preview.meta({
  title: "Organisms/NavBar",
  component: NavBar,
  parameters: { parts: ["NavBar"], rules: { do: ["One action each side, at most.", "Title the screen in one or two words."], dont: ["Put the risk warning here: it ends the screen as a RiskNote."] } },
  args: { title: "Autopilot" },
});
export default meta;

export const Playground = meta.story({});
export const WithActions = meta.story({
  name: "Actions on both sides",
  args: {
    left: <IconButton label="Control center"><IconShield size={22} /></IconButton>,
    right: <IconButton label="New Autopilot"><IconPlus size={22} /></IconButton>,
  },
});
export const Back = meta.story({ args: { title: "Control center", back: "/autopilot" } });
