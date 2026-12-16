import preview from "../../../.storybook/preview";
import { Facts } from "./Facts";

const meta = preview.meta({
  title: "Molecules/Facts",
  component: Facts,
  parameters: { parts: ["Facts"], rules: { do: ["Keep it to three short facts inside a card."], dont: ["Use tiles inside a card that is already a tile."] } },
  args: { items: [["Trades", "14"], ["Won", "57%"], ["Running", "22 days"]] },
});
export default meta;

export const Playground = meta.story({});
