import preview from "../../../.storybook/preview";
import { useToast } from "./Toast";
import { Button } from "@/ui/atoms/Button";

/** useToast — a short message above the tab bar, for the broker's app features the prototype leaves as they are. A hook: call it, render the node, call say(). */
const meta = preview.meta({ title: "Molecules/Toast", parameters: { frame: true, rules: { do: ["Say what isn’t built in the prototype, plainly."], dont: ["Use it for results or errors: those belong on the screen."] } } });
export default meta;

export const Interactive = meta.story({
  render: function Render() {
    const [toast, say] = useToast();
    return (
      <div className="p-5">
        <Button onClick={() => say("Transfers work as they do in the broker's app today.")}>Show a toast</Button>
        {toast}
      </div>
    );
  },
});
