import preview from "../../../.storybook/preview";
import { Text } from "./Text";

const meta = preview.meta({
  title: "Atoms/Text",
  component: Text,
  parameters: {
    parts: ["Text"],
    rules: {
      do: ["Say what a line is (variant, tone) and let the atom decide how it looks.", "Use numeric for any figure that can change, so digits don’t jump.", "Use className for layout only: margins, alignment, truncation."],
      dont: ["Put text-*, font-*, leading-* or tracking-* classes on a screen: the check fails the build.", "Pick a size to make something louder: pick the variant whose job it is.", "Use colour alone for meaning: a loss also has its minus sign."],
    },
  },
  args: { variant: "body", tone: "strong", children: "It trades within your limits." },
  argTypes: {
    variant: { control: "select", options: ["micro", "caption", "body", "body-lg", "headline", "figure", "title", "hero", "display", "overline"] },
    tone: { control: "select", options: ["inherit", "default", "strong", "muted", "gain", "loss", "warn", "link", "primary", "onColor"] },
    weight: { control: "inline-radio", options: [undefined, "regular", "medium", "semibold", "light"] },
    leading: { control: "inline-radio", options: ["normal", "snug", "tight"] },
  },
});
export default meta;

export const Playground = meta.story({});

export const Tones = meta.story({
  render: () => (
    <div className="space-y-1">
      {(["strong", "default", "muted", "gain", "loss", "warn", "link", "primary"] as const).map((t) => (
        <Text key={t} variant="body" tone={t}>{t}: Atlas closed EURUSD</Text>
      ))}
      <div className="rounded-tile bg-ink-strong px-3 py-2"><Text variant="body" tone="onColor">onColor: on a dark fill</Text></div>
    </div>
  ),
});

export const Weights = meta.story({
  render: () => (
    <div className="space-y-1">
      <Text variant="body-lg" tone="strong">regular: the default</Text>
      <Text variant="body-lg" tone="strong" weight="medium">medium: the active tab</Text>
      <Text variant="body-lg" tone="strong" weight="semibold">semibold: a heading inside a card</Text>
      <Text variant="title" tone="strong">light: titles and big numbers, built in</Text>
    </div>
  ),
});

export const VoiceAndFigures = meta.story({
  name: "Voice and figures",
  render: () => (
    <div className="space-y-3">
      <Text variant="headline" tone="strong" voice>I’m planning to buy USDJPY.</Text>
      <Text variant="caption" tone="muted">voice: Atlas speaking. Same SF Pro, set a touch tighter.</Text>
      <div className="flex gap-6">
        <Text variant="body-lg" tone="strong" numeric>€1,111.10<br />€  988.20</Text>
        <Text variant="body-lg" tone="strong">€1,111.10<br />€988.20</Text>
      </div>
      <Text variant="caption" tone="muted">numeric (left): tabular figures, so amounts line up.</Text>
    </div>
  ),
});
