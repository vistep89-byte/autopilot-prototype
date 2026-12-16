import preview from "../../../.storybook/preview";
import { Notice } from "./Notice";
import { Button } from "@/ui/atoms/Button";
import { Panel } from "@/ui/atoms/Panel";

const meta = preview.meta({
  title: "Molecules/Notice",
  component: Notice,
  parameters: {
    parts: ["Notice"],
    rules: { do: ["Use for a message about the whole step, or one that asks you to act.", "Use size sm inside a card."], dont: ["Use for a line under a control: that is Hint.", "Stack two Notices: say it in one."] },
  },
  args: { tone: "warn", children: "At €5 a trade it can’t trade XAUUSD: the smallest trade risks about €17." },
  argTypes: { tone: { control: "inline-radio", options: ["warn", "info"] }, size: { control: "inline-radio", options: ["md", "sm"] } },
});
export default meta;

export const Playground = meta.story({});
export const Info = meta.story({ args: { tone: "info", children: "Leverage is capped at 1:30 on the markets you picked." } });
export const WithAction = meta.story({
  name: "With a title and actions",
  render: () => (
    <Notice
      tone="warn"
      title="That doesn’t match your test"
      action={<div className="flex gap-2"><Button size="sm" variant="dark">Pick the match</Button><Button size="sm" variant="outline">Keep it</Button></div>}
    >
      Your Appropriateness Test points to steadier trading.
    </Notice>
  ),
});
export const InACard = meta.story({
  name: "Size sm, inside a card",
  render: () => (
    <Panel tone="raised" className="space-y-2">
      <Notice size="sm" tone="warn">Paused itself after losing €61.30.</Notice>
      <Notice size="sm" tone="info">The market is closed. It waits for the open.</Notice>
    </Panel>
  ),
});
