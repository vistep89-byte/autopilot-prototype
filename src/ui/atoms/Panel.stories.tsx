import preview from "../../../.storybook/preview";
import { Panel, type PanelTone } from "./Panel";
import { Text } from "./Text";

const meta = preview.meta({
  title: "Atoms/Panel",
  component: Panel,
  parameters: {
    layout: "padded",
    parts: ["Panel"],
    rules: {
      do: ["Pick the tone by what the box is for, not by how it looks.", "Use raised only for something you can tap."],
      dont: ["Draw a box with bg-, border- or rounded- classes on a screen.", "Nest a Panel in a Panel of the same tone."],
    },
  },
  args: { tone: "sunken", children: "It trades within your limits." },
});
export default meta;

const TONES: [PanelTone, string][] = [
  ["sunken", "Grey fill: explanations, a group of facts, a choice to make"],
  ["outline", "Hairline on white: a record or a summary"],
  ["raised", "White with a soft shadow: a card you can tap"],
  ["warn", "Amber tint: something to know before going on"],
  ["accent", "Brand-red border: the one thing that needs you now"],
  ["alert", "Amber border: something went wrong and needs a look"],
  ["success", "Green tint: it worked"],
];

export const Playground = meta.story({});
export const Tones = meta.story({
  render: () => (
    <div className="space-y-3">
      {TONES.map(([tone, use]) => (
        <Panel key={tone} tone={tone}>
          <Text variant="body" weight="semibold">{tone}</Text>
          <Text variant="caption" leading="snug" className="mt-0.5 opacity-80">{use}</Text>
        </Panel>
      ))}
    </div>
  ),
});
export const Padding = meta.story({
  render: () => (
    <div className="space-y-3">
      <Panel pad="md"><Text variant="body">md · 16 px (default)</Text></Panel>
      <Panel pad="sm"><Text variant="body">sm · 14 / 12 px, a note inside a step</Text></Panel>
      <Panel pad="none" tone="outline" className="divide-y divide-hairline">
        <Text variant="body" className="px-4 py-3">none · rows bring their own padding</Text>
        <Text variant="body" className="px-4 py-3">second row</Text>
      </Panel>
    </div>
  ),
});
