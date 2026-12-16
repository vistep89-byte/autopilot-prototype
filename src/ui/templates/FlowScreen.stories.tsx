import preview from "../../../.storybook/preview";
import { FlowScreen, ScreenFooter } from "./FlowScreen";
import { Button } from "@/ui/atoms/Button";
import { IconButton } from "@/ui/atoms/IconButton";
import { IconClose } from "@/ui/atoms/icons";
import { StepProgress } from "@/ui/atoms/StepProgress";
import { Text } from "@/ui/atoms/Text";
import { NavBar } from "@/ui/organisms/NavBar";
import { OptionCard } from "@/ui/molecules/OptionCard";

const meta = preview.meta({
  title: "Templates/FlowScreen",
  component: FlowScreen,
  subcomponents: { ScreenFooter },
  parameters: { frame: true, parts: ["FlowScreen", "ScreenFooter"], rules: { do: ["One main action, in the footer.", "Let the client step back without losing answers."], dont: ["Show the tab bar inside a flow."] } },
});
export default meta;

export const SetupStep = meta.story({
  name: "A setup step, from parts",
  render: () => (
    <div className="flex h-[844px] flex-col pt-[47px]">
      <FlowScreen
        nav={<NavBar title="New Autopilot" onBack={() => {}} right={<IconButton label="Close"><IconClose size={22} /></IconButton>} />}
        progress={<StepProgress total={6} current={4} />}
        footer={<Button arrow>Next</Button>}
      >
        <Text as="h2" variant="title" tone="strong">How much does it do on its own?</Text>
        <div className="mt-5 space-y-2.5">
          <OptionCard title="Only suggests" body="It finds trades. You place them with one tap." selected={false} onSelect={() => {}} />
          <OptionCard title="Asks before each trade" body="It prepares the trade and waits for you to approve it." selected onSelect={() => {}} />
        </div>
      </FlowScreen>
    </div>
  ),
});
