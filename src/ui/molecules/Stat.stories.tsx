import preview from "../../../.storybook/preview";
import { Stat, StatGrid } from "./Stat";

const meta = preview.meta({
  title: "Molecules/Stat",
  component: Stat,
  subcomponents: { StatGrid },
  parameters: {
    parts: ["Stat", "StatGrid"],
    rules: { do: ["Pick the kind by the job: a receipt, a summary, a market."], dont: ["Draw a grey tile with a label and a number yourself."] },
  },
  args: { label: "At risk", value: "€9.30", kind: "receipt" },
  argTypes: { kind: { control: "inline-radio", options: ["receipt", "summary", "market"] }, tone: { control: "inline-radio", options: ["strong", "gain", "loss"] } },
});
export default meta;

export const Playground = meta.story({});
export const Receipt = meta.story({
  name: "receipt · one trade",
  render: () => (
    <StatGrid>
      <Stat label="Size" value="0.06 lot" />
      <Stat label="At risk" value="€9.30" />
      <Stat label="Within limits" value="Yes" tone="gain" />
    </StatGrid>
  ),
});
export const Summary = meta.story({
  name: "summary · how it’s doing",
  render: () => (
    <StatGrid cols={4}>
      <Stat kind="summary" label="Trades" value="14" />
      <Stat kind="summary" label="Won" value="57%" />
      <Stat kind="summary" label="Fees" value="€3.20" />
      <Stat kind="summary" label="Worst fall" value="−€29" tone="loss" />
    </StatGrid>
  ),
});
export const Market = meta.story({
  name: "market · by market, scrolls",
  render: () => (
    <StatGrid scroll>
      <Stat kind="market" label="EURUSD" value="+€31.40" sub="8 trades" tone="gain" />
      <Stat kind="market" label="USDJPY" value="+€18.60" sub="4 trades" tone="gain" />
      <Stat kind="market" label="XAUUSD" value="−€3.80" sub="2 trades" tone="loss" />
    </StatGrid>
  ),
});
