import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Button, ButtonStatus } from "./Button";
import { IconCheck, IconPause } from "./icons";
import { SectionHeader } from "@/ui/molecules/Section";

const meta = preview.meta({
  title: "Atoms/Button",
  component: Button,
  parameters: {
    parts: ["Button", "ButtonStatus"],
    rules: {
      do: ["One primary per screen: the step forward.", "Put the screen’s main action in the footer, in thumb reach.", "Swap the buttons for a ButtonStatus once they’re answered."],
      dont: ["Draw a pill with your own classes: the check fails it.", "Use danger-outline for anything but stopping or closing.", "Put two primaries side by side: make one secondary."],
    },
  },
  args: { children: "Continue", onClick: fn() },
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "dark", "outline", "ghost", "danger-outline"] },
    size: { control: "inline-radio", options: ["lg", "md", "sm"] },
  },
});
export default meta;

const VARIANTS = ["primary", "secondary", "dark", "outline", "ghost", "danger-outline"] as const;

export const Playground = meta.story({ args: { variant: "primary", arrow: true } });

export const Matrix = meta.story({
  name: "Variants × sizes",
  parameters: { layout: "padded" },
  render: () => (
    <div className="space-y-6">
      {(["lg", "md", "sm"] as const).map((size) => (
        <section key={size}>
          <SectionHeader as="h3">{size === "lg" ? "lg · 56 · the screen’s main action" : size === "md" ? "md · 48 · in a card or sheet" : "sm · 40 · a choice inside a card"}</SectionHeader>
          <div className="grid grid-cols-2 gap-2">
            {VARIANTS.map((v) => <Button key={v} size={size} variant={v}>{v}</Button>)}
            <Button size={size} disabled>disabled</Button>
          </div>
        </section>
      ))}
    </div>
  ),
});

export const WithIcon = meta.story({ name: "With an icon", args: { variant: "secondary", children: <><IconPause size={20} /> Pause Atlas</> } });

export const Pair = meta.story({
  name: "A pair in a card",
  render: () => (
    <div className="grid grid-cols-2 gap-2">
      <Button size="md" variant="secondary">Decline</Button>
      <Button size="md">Approve</Button>
    </div>
  ),
});

export const Status = meta.story({
  name: "ButtonStatus",
  render: () => (
    <div className="space-y-2">
      <ButtonStatus><IconCheck size={16} /> Declined. Atlas won’t come back with it.</ButtonStatus>
      <ButtonStatus><span className="size-4 animate-spin rounded-full border-2 border-ink-muted border-t-transparent" /> Sending to market…</ButtonStatus>
    </div>
  ),
});
