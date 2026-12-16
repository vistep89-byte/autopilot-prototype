import preview from "../../../.storybook/preview";
import { TabScreen } from "./TabScreen";
import { AutopilotCard } from "@/ui/organisms/AutopilotCard";
import { NavBar } from "@/ui/organisms/NavBar";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { IconButton } from "@/ui/atoms/IconButton";
import { IconPlus, IconShield } from "@/ui/atoms/icons";
import { Change, ResultHeader } from "@/ui/molecules/ResultHeader";
import { RiskNote } from "@/ui/molecules/RiskNote";
import { StatusBadge } from "@/ui/molecules/StatusBadge";

const meta = preview.meta({
  title: "Templates/TabScreen",
  component: TabScreen,
  parameters: {
    frame: true,
    nextjs: { appDirectory: true, navigation: { pathname: "/autopilot" } },
    parts: ["TabScreen"],
    rules: { do: ["Start with a NavBar, end with a RiskNote."], dont: ["Add a footer button: a tab screen has the tab bar there."] },
  },
});
export default meta;

/** The Autopilot list, put together from the library only. */
export const AutopilotList = meta.story({
  name: "The Autopilot list, from parts",
  render: () => (
    <div className="flex h-[844px] flex-col pt-[47px]">
      <TabScreen>
        <NavBar
          title="Autopilot"
          left={<IconButton label="Control center"><IconShield size={22} /></IconButton>}
          right={<IconButton label="New Autopilot"><IconPlus size={22} /></IconButton>}
        />
        <ResultHeader className="px-5 pt-3" label="Total result after fees" value={46.2} sub={<Change value={34.8} period="past week" />} />
        <div className="px-5 pt-6">
          <AutopilotCard
            href="/autopilot/ap1"
            avatar={<AutopilotAvatar avatar={{ character: 0, color: 0 }} size={44} />}
            name="Atlas"
            status={<StatusBadge state="live">Trading · Real money</StatusBadge>}
            net={46.2}
            percent={4.6}
            facts={[["Trades", "14"], ["Won", "57%"], ["Running", "22 days"]]}
            curve={[0, 6.2, -3.4, 12.4, 2.8, -9.6, 11.4, 21.8, 9.4, 27.2, 37.4, 30.2, 46.2]}
          />
        </div>
        <RiskNote className="px-5 pb-6 pt-6" />
      </TabScreen>
    </div>
  ),
});
