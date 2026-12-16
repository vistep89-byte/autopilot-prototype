import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { TradeRow } from "./TradeRow";
import { Tag } from "@/ui/atoms/Tag";
import { ListGroup } from "./List";

const meta = preview.meta({
  title: "Molecules/TradeRow",
  component: TradeRow,
  parameters: { parts: ["TradeRow"], rules: { do: ["Open the trade’s Why card on tap.", "Say what closed it: Hit target, Hit stop, Closed early, Trailing stop."], dont: ["Show a result before fees."] } },
  args: { market: "EURUSD", sub: "Buy · Hit target · 2 Dec", pnl: 12.4, onClick: fn() },
});
export default meta;

export const Playground = meta.story({});
export const List = meta.story({
  render: () => (
    <ListGroup as="ul" title="Closed">
      <li><TradeRow market="EURUSD" sub="Buy · Hit target · 2 Dec" pnl={12.4} onClick={fn()} /></li>
      <li><TradeRow market="GBPUSD" sub="Sell · Hit stop · 3 Dec" pnl={-9.6} onClick={fn()} /></li>
      <li><TradeRow market="USDJPY" tag={<Tag>Closed by you</Tag>} sub="Sell · 3 Dec" pnl={-4.1} onClick={fn()} /></li>
    </ListGroup>
  ),
});
