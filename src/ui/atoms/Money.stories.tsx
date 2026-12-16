import preview from "../../../.storybook/preview";
import { Money, Percent } from "./Money";
import { Text } from "./Text";

const meta = preview.meta({
  title: "Atoms/Money",
  component: Money,
  parameters: {
    parts: ["Money", "Percent"],
    rules: {
      do: ["Show every result after fees, in the account currency.", "Use tone result for a change or a trade’s P&L: green up, red down, grey at zero.", "Use tone loss for the one big number: red when down, ink otherwise."],
      dont: ["Format money by hand with formatMoney inside a screen.", "Colour a big number green: at display size it shouts.", "Use a hyphen for minus: Money uses the true minus sign."],
    },
  },
  args: { value: 46.2, variant: "display", tone: "loss" },
  argTypes: { tone: { control: "select", options: ["result", "loss", "strong", "muted", "inherit"] } },
});
export default meta;

export const Playground = meta.story({});

export const Results = meta.story({
  render: () => (
    <div className="space-y-2">
      {[46.2, -15.1, 0].map((v) => (
        <div key={v} className="flex items-baseline gap-4">
          <Money value={v} variant="body-lg" tone="result" />
          <Percent value={v / 10} variant="body" />
          <Text as="span" variant="caption" tone="muted">tone result</Text>
        </div>
      ))}
    </div>
  ),
});

export const BigNumber = meta.story({
  name: "The big number",
  render: () => (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between"><Money value={46.2} variant="display" tone="loss" /><Percent value={4.6} variant="figure" /></div>
      <div className="flex items-baseline justify-between"><Money value={-15.1} variant="display" tone="loss" /><Percent value={-1.5} variant="figure" /></div>
    </div>
  ),
});

export const Formats = meta.story({
  render: () => (
    <div className="space-y-1">
      <Text variant="body" tone="muted">Balance: <Money value={2450} signed={false} tone="strong" /></Text>
      <Text variant="body" tone="muted">A round limit: <Money value={800} signed={false} cents={false} tone="strong" /></Text>
      <Text variant="body" tone="muted">A result: <Money value={21.8} tone="result" /></Text>
    </div>
  ),
});
