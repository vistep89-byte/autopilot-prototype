import { fn } from "storybook/test";
import preview from "../../../.storybook/preview";
import { Sheet, SheetActions } from "./Sheet";
import { Button } from "@/ui/atoms/Button";
import { Text } from "@/ui/atoms/Text";

const meta = preview.meta({
  title: "Organisms/Sheet",
  component: Sheet,
  parameters: {
    frame: true,
    parts: ["Sheet", "SheetActions"],
    rules: {
      do: [
        "Use for a short task or an answer that keeps the screen behind it.",
        "End every sheet with <SheetActions> in the footer: one full-width action, the way out under it.",
        "Say what stays in the way out (Keep it running), or Cancel. A sheet with nothing to do ends on a grey Done.",
      ],
      dont: ["Stack a sheet on a sheet.", "Put small, black or side-by-side buttons in a sheet's footer."],
    },
  },
});
export default meta;

export const Confirm = meta.story({
  name: "Confirm: one action, the way out under it",
  render: () => (
    <Sheet open onClose={fn()} title="Resume Atlas?" footer={<SheetActions main={<Button>Resume Atlas</Button>} out="Keep it paused" onOut={fn()} />}>
      <Text variant="body" tone="default" leading="snug">It picks up with the same rules and limits.</Text>
    </Sheet>
  ),
});

export const Stop = meta.story({
  name: "Stop: the action outlined in red",
  render: () => (
    <Sheet open onClose={fn()} title="Stop Atlas?" footer={<SheetActions main={<Button variant="danger-outline">Stop Atlas</Button>} out="Keep it running" onOut={fn()} />}>
      <Text variant="body" tone="default" leading="snug">It closes its trades and won&apos;t open new ones.</Text>
    </Sheet>
  ),
});

export const Edit = meta.story({
  name: "Edit: Save, Cancel",
  render: () => (
    <Sheet open onClose={fn()} title="Make it yours" footer={<SheetActions main={<Button>Save</Button>} out="Cancel" onOut={fn()} />}>
      <Text variant="body" tone="default" leading="snug">Cancel puts back what was there.</Text>
    </Sheet>
  ),
});

export const Leave = meta.story({
  name: "Two ways to end it",
  render: () => (
    <Sheet
      open
      onClose={fn()}
      title="Exit setup?"
      footer={<SheetActions main={<Button>Save draft and exit</Button>} also={{ label: "Discard and exit", onClick: fn() }} out="Continue setup" onOut={fn()} />}
    >
      <Text variant="body" tone="default" leading="snug">Your answers stay here until you come back.</Text>
    </Sheet>
  ),
});

export const Info = meta.story({
  name: "Nothing to do: Done",
  render: () => (
    <Sheet open onClose={fn()} title="Account type" footer={<SheetActions out="Done" onOut={fn()} />}>
      <Text variant="body" tone="default" leading="snug">Raw: spread from 0.0 pips plus a fixed fee per lot.</Text>
    </Sheet>
  ),
});
