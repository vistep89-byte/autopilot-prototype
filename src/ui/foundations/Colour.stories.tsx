import preview from "../../../.storybook/preview";
import { Swatch, contrast } from "./tokens";
import { COLORS } from "@/domain/identity";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { Text } from "@/ui/atoms/Text";
import { SectionHeader } from "@/ui/molecules/Section";

/**
 * The broker app's colours, sampled from the live app (brand/README.md) and kept in `src/app/globals.css`.
 * One accent, crimson. Gains are green, losses crimson, warnings amber. Colour never carries meaning alone:
 * every result also has a sign, every state a word.
 */
const meta = preview.meta({ title: "Foundations/Colour", parameters: { layout: "padded" } });
export default meta;

const GROUPS: [string, [string, string, boolean?][]][] = [
  ["Brand", [
    ["--ap-primary", "Primary: the step forward, the active tab, a loss", true],
    ["--ap-primary-pressed", "Primary under a finger", true],
    ["--ap-primary-disabled", "Primary, disabled"],
    ["--ap-primary-tint", "Danger and request backgrounds"],
    ["--ap-tabbar", "The broker app's wine tab bar"],
    ["--ap-tabbar-ink", "Tab labels on the wine bar"],
  ]],
  ["Text", [
    ["--ap-text-strong", "Strong: titles, values, what matters", true],
    ["--ap-text", "Default: running text", true],
    ["--ap-text-muted", "Muted: labels, secondary lines", true],
    ["--ap-link", "Links and text buttons", true],
  ]],
  ["Surfaces and lines", [
    ["--ap-surface", "The page"],
    ["--ap-surface-sunken", "Sunken: grouped content, tiles"],
    ["--ap-surface-muted", "Muted: secondary buttons, chips"],
    ["--ap-surface-pressed", "Grey controls under a finger"],
    ["--ap-surface-control", "Round icon buttons: − and +, the microphone"],
    ["--ap-hairline", "Hairline: dividers, card borders"],
    ["--ap-border", "Border: chips, fields"],
  ]],
  ["Results and states", [
    ["--ap-success", "Gain: a result above zero, Yes", true],
    ["--ap-success-tint", "It worked"],
    ["--ap-loss", "Loss: a result below zero", true],
    ["--ap-warning", "Warning text and icons: margin, paused", true],
    ["--ap-warning-tint", "Warning background"],
    ["--ap-live-dot", "The live dot on a running Autopilot (never text)"],
  ]],
];

export const Palette = meta.story({
  render: () => (
    <div className="space-y-6">
      {GROUPS.map(([title, rows]) => (
        <section key={title}>
          <SectionHeader as="h3">{title}</SectionHeader>
          <ul className="divide-y divide-hairline">
            {rows.map(([t, role, text]) => <Swatch key={t} token={t} role={role} text={text} />)}
          </ul>
        </section>
      ))}
    </div>
  ),
});

/** The client's own colours for an Autopilot, from `src/domain/identity.ts`. Each keeps the white eyes at 3:1 or more. */
export const AutopilotColours = meta.story({
  name: "Autopilot colours",
  render: () => (
    <ul className="divide-y divide-hairline">
      {COLORS.map((c, i) => (
        <li key={c.name} className="flex items-center gap-3 py-2">
          <AutopilotAvatar avatar={{ character: 0, color: i }} size={44} />
          <Text as="span" variant="body" tone="strong" className="flex-1">{c.name}</Text>
          <Text as="span" variant="caption" tone="muted" numeric>{c.hex} · {contrast(c.hex, "#ffffff")?.toFixed(1)}:1 with white</Text>
        </li>
      ))}
    </ul>
  ),
});
