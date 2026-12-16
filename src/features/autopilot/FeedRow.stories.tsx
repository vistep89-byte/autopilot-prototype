import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { atlas } from "./fixtures";
import { FeedRow } from "./FeedRow";

/** One line of activity on the timeline: what it did, in its own voice when it speaks. */
const meta = preview.meta({ title: "Organisms/Autopilot/FeedRow", component: FeedRow, parameters: { parts: ["FeedRow"] } });
export default meta;

export const Feed = meta.story({
  render: () => {
    const feed = atlas().feed.slice(0, 5);
    return <ul>{feed.map((f, i) => <FeedRow key={f.id} item={f} last={i === feed.length - 1} onOpen={f.tradeId ? fn() : undefined} />)}</ul>;
  },
});
