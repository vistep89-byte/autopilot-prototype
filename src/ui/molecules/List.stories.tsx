import { useState } from "react";
import preview from "../../../.storybook/preview";
import { ChoiceRow, InfoRow, ListGroup, NavRow, TextRow, ToggleRow } from "./List";
import { TradeRow } from "./TradeRow";
import { Money } from "@/ui/atoms/Money";
import { TextButton } from "@/ui/atoms/TextButton";

const meta = preview.meta({
  title: "Molecules/List",
  component: ListGroup,
  subcomponents: { NavRow, ToggleRow, ChoiceRow, InfoRow, TextRow, TradeRow },
  parameters: {
    layout: "padded",
    parts: ["ListGroup", "NavRow", "ToggleRow", "ChoiceRow", "InfoRow", "TextRow", "TradeRow"],
    rules: {
      do: ["Keep rows to one kind each: opens, switches, reads or says.", "Put the reason in the group footer, not in every row."],
      dont: ["Build a row from divs and a chevron, or a <dl> grid of label and value.", "Put two controls in one row.", "Title a list with anything but the group header."],
    },
  },
});
export default meta;

export const Rows = meta.story({
  name: "Every kind of row",
  render: function Render() {
    const [on, setOn] = useState(true);
    return (
      <div className="space-y-6">
        <ListGroup title="When it trades" footer="Every rule can only make it stricter.">
          <NavRow label="Trading hours" value="Any time" onClick={() => {}} />
          <NavRow label="Verify your identity" sub="A photo of your ID and a selfie." action="Verify" onClick={() => {}} />
          <ToggleRow label="One trade per currency" sub="No EURUSD and EURGBP at once" checked={on} onChange={setOn} />
          <TextRow label="Close everything before a rate decision" sub="From your words, 12 Dec" action={<TextButton size="caption">Remove</TextButton>} />
        </ListGroup>
        <ListGroup title="Set for you">
          <InfoRow label="In one day" value="Up to €30" />
          <InfoRow label="Result" value="+€21.80" tone="gain" />
          <InfoRow label="Worst fall" value="−€29" tone="loss" />
          <InfoRow label="Practice results" sub="Shown apart, not counted" value="Kept" />
          <InfoRow label="Exit plan" value="Target 1.17300, stop 1.16280. Both sit on the broker's server and work with your phone off." stacked />
          <InfoRow label="Result after costs" value={<Money value={21.8} variant="body" tone="result" weight="semibold" />} emphasis />
        </ListGroup>
        <ListGroup title="Pick one">
          <ChoiceRow label="London hours" selected onSelect={() => {}} />
          <ChoiceRow label="Any time" selected={false} onSelect={() => {}} />
        </ListGroup>
        <ListGroup title="Trades">
          <TradeRow market="EURUSD" sub="Buy · Hit target · 14 Dec" pnl={21.8} onClick={() => {}} />
          <TradeRow market="GBPUSD" sub="Sell · Hit stop · 15 Dec" pnl={-9.6} />
        </ListGroup>
        <ListGroup tone="sunken" title="Inside another card">
          <TextRow label="Buy USDJPY" sub="Its smallest trade risks over your limit." />
        </ListGroup>
      </div>
    );
  },
});

export const LongSub = meta.story({
  name: "A long sub line",
  render: () => (
    <ListGroup>
      <NavRow label="Your own rules" sub="Optional. Trading hours, when to take profit, or anything in your own words." value="None" onClick={() => {}} />
    </ListGroup>
  ),
});
