import preview from "../../../.storybook/preview";
import { TabBar } from "./TabBar";

const meta = preview.meta({
  title: "Organisms/TabBar",
  component: TabBar,
  parameters: {
    frame: true,
    nextjs: { appDirectory: true, navigation: { pathname: "/autopilot" } },
    parts: ["TabBar"],
    rules: { do: ["Keep the broker app’s tabs; Autopilot is the one new tab."], dont: ["Add a fourth tab or a hamburger menu."] },
  },
});
export default meta;

export const OnAutopilot = meta.story({ name: "On the Autopilot tab", render: () => <div className="flex h-[844px] flex-col justify-end"><TabBar /></div> });
