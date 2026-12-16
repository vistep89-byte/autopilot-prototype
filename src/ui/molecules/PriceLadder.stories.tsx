import preview from "../../../.storybook/preview";
import { PriceLadder } from "./PriceLadder";
import { Panel } from "@/ui/atoms/Panel";

const meta = preview.meta({
  title: "Molecules/PriceLadder",
  component: PriceLadder,
  parameters: {
    parts: ["PriceLadder"],
    rules: {
      do: ["Put the winning side on top for a buy and a sell alike.", "Show what each price makes or loses after costs.", "Merge prices that are the same: a stop moved to the entry, a target hit."],
      dont: ["Show only prices: the client thinks in euros.", "Order by price, which flips for a sell."],
    },
  },
  decorators: [(Story) => <Panel tone="outline" pad="none" className="px-4 py-1.5"><Story /></Panel>],
  args: {
    rows: [
      { label: "Target", price: "1.17300", money: 17.32 },
      { label: "Now", price: "1.16891", money: 6.8, mark: true },
      { label: "Entry", price: "1.16620", entry: true },
      { label: "Stop", price: "1.16280", money: -8.93 },
    ],
  },
});
export default meta;

/** An open trade: where the price is between its stop and target. */
export const Open = meta.story({});

/** Closed at the target, after the break-even rule moved the stop to the entry price. */
export const HitTarget = meta.story({
  args: {
    rows: [
      { label: "Target", price: "1.17441", money: 21.8, mark: true, note: "Closed here" },
      { label: "Entry and stop", price: "1.16580", money: -0.35, entry: true, note: "Moved from 1.16240" },
    ],
  },
});

/** A sell that hit its stop: the target is still on top, though its price is lower. */
export const HitStop = meta.story({
  args: {
    rows: [
      { label: "Target", price: "1.32460", money: 19.37 },
      { label: "Entry", price: "1.33220", entry: true },
      { label: "Stop", price: "1.33586", money: -9.6, mark: true, note: "Closed here" },
    ],
  },
});
