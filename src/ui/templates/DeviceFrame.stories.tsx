import preview from "../../../.storybook/preview";
import { DeviceFrame } from "./DeviceFrame";
import { Text } from "@/ui/atoms/Text";

const meta = preview.meta({
  title: "Templates/DeviceFrame",
  component: DeviceFrame,
  parameters: { bare: true, layout: "fullscreen", parts: ["DeviceFrame"], rules: { do: ["Judge every screen inside it, at 390 × 844."], dont: ["Design to the desktop window: on a phone the app fills the screen."] } },
});
export default meta;

export const Desktop = meta.story({
  render: () => (
    <div className="bg-[#1d0309]">
      <DeviceFrame>
        <div className="grid flex-1 place-items-center"><Text variant="body" tone="muted">The app fills this frame.</Text></div>
      </DeviceFrame>
    </div>
  ),
});
