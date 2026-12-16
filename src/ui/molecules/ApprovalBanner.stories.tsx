import preview from "../../../.storybook/preview";
import { ApprovalBanner } from "./ApprovalBanner";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";

const meta = preview.meta({
  title: "Molecules/ApprovalBanner",
  component: ApprovalBanner,
  parameters: { parts: ["ApprovalBanner"], rules: { do: ["Show one per waiting request, above the list."], dont: ["Approve from the banner: it only takes you to the request."] } },
  args: { href: "/autopilot/ap1", avatar: <AutopilotAvatar avatar={{ character: 0, color: 0 }} size={36} />, title: "Atlas needs your approval", sub: "Buy USDJPY with €9 at risk" },
});
export default meta;

export const Playground = meta.story({});
