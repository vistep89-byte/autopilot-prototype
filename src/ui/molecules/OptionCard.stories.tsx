import { useState } from "react";
import preview from "../../../.storybook/preview";
import { OptionCard } from "./OptionCard";

const meta = preview.meta({
  title: "Molecules/OptionCard",
  component: OptionCard,
  parameters: { parts: ["OptionCard"], rules: { do: ["Say what each choice means in one line.", "Show a locked choice and when it opens."], dont: ["Hide a choice the client can’t pick yet."] } },
});
export default meta;

export const States = meta.story({
  render: function Render() {
    const [v, setV] = useState("ask");
    return (
      <div className="space-y-2.5" role="radiogroup">
        <OptionCard title="Only suggests" body="It finds trades. You place them with one tap." selected={v === "suggest"} onSelect={() => setV("suggest")} />
        <OptionCard title="Asks before each trade" body="It prepares the trade and waits for you to approve it." selected={v === "ask"} onSelect={() => setV("ask")} />
        <OptionCard title="Trades on its own" body="It trades within your limits and tells you right after." locked lockedLabel="Available after 30 days of trading within limits" selected={false} />
      </div>
    );
  },
});
