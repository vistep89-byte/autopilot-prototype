import preview from "../../../.storybook/preview";
import { PageSheet } from "./PageSheet";
import { Button } from "@/ui/atoms/Button";
import { TextButton } from "@/ui/atoms/TextButton";
import { ListGroup, NavRow } from "@/ui/molecules/List";

const meta = preview.meta({
  title: "Templates/PageSheet",
  component: PageSheet,
  parameters: { frame: true, parts: ["PageSheet"], rules: { do: ["Use for a task inside a flow: it comes back to the same step."], dont: ["Show the flow’s back, close or step bar on it."] } },
});
export default meta;

export const OwnRules = meta.story({
  name: "Your own rules, from parts",
  render: () => (
    <div className="flex h-[844px] flex-col pt-[47px]">
      <PageSheet title="Your own rules" done={<TextButton size="nav">Done</TextButton>} footer={<Button arrow>Read it back to me</Button>}>
        <ListGroup title="When it trades">
          <NavRow label="Trading hours" value="Any time" onClick={() => {}} />
          <NavRow label="Hold trades" value="Up to 5 days" onClick={() => {}} />
        </ListGroup>
      </PageSheet>
    </div>
  ),
});
