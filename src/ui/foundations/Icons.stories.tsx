import preview from "../../../.storybook/preview";
import * as Icons from "@/ui/atoms/icons";
import { Text } from "@/ui/atoms/Text";

/** The icon set: SF Symbols' weight and shapes, drawn as SVG so the web prototype matches the iOS app. Always beside a word or with an aria-label. */
const meta = preview.meta({ title: "Foundations/Icons", parameters: { layout: "padded" } });
export default meta;

export const Set = meta.story({
  render: () => (
    <ul className="grid grid-cols-5 gap-x-3 gap-y-5">
      {Object.entries(Icons).map(([name, Icon]) => (
        <li key={name} className="flex flex-col items-center gap-1.5 text-ink-strong">
          <Icon size={24} />
          <Text as="span" variant="micro" tone="muted">{name.replace("Icon", "")}</Text>
        </li>
      ))}
    </ul>
  ),
});
