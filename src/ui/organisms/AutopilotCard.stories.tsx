import preview from "../../../.storybook/preview";
import { AutopilotCard } from "./AutopilotCard";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { StatusBadge } from "@/ui/molecules/StatusBadge";

const meta = preview.meta({
  title: "Organisms/AutopilotCard",
  component: AutopilotCard,
  parameters: {
    parts: ["AutopilotCard"],
    rules: {
      do: ["Keep the order of its page: who and how, the result, how it got there.", "Add a note only when something needs a look."],
      dont: ["Rebuild the card on a screen: change it here and the list follows."],
    },
  },
  args: {
    href: "/autopilot/ap1",
    avatar: <AutopilotAvatar avatar={{ character: 0, color: 0 }} size={44} />,
    name: "Atlas",
    status: <StatusBadge state="live">Trading · Real money</StatusBadge>,
    net: 46.2,
    percent: 4.6,
    facts: [["Trades", "14"], ["Won", "57%"], ["Running", "22 days"]],
    curve: [0, 6.2, -3.4, 12.4, 2.8, -9.6, 11.4, 21.8, 9.4, 27.2, 37.4, 30.2, 46.2],
  },
});
export default meta;

export const Running = meta.story({});
export const NeedsALook = meta.story({
  name: "Paused itself",
  args: {
    avatar: <AutopilotAvatar avatar={{ character: 2, color: 3 }} size={44} />,
    name: "Rex",
    status: <StatusBadge state="held">Paused · Real money</StatusBadge>,
    net: -61.3,
    percent: -12.3,
    facts: [["Trades", "9"], ["Won", "33%"], ["Running", "15 days"]],
    curve: [0, -4, 2, -9, -24, -18, -40, -61.3],
    note: { tone: "warn", text: "Paused itself after losses. Review before resuming." },
  },
});
export const FirstDay = meta.story({ name: "Before its first trade", args: { net: 0, percent: 0, facts: [], curve: [0] } });
