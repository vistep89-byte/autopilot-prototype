import { useState } from "react";
import preview from "../../../.storybook/preview";
import { VoiceField } from "./VoiceField";

const meta = preview.meta({
  title: "Molecules/VoiceField",
  component: VoiceField,
  parameters: { parts: ["VoiceField"], rules: { do: ["Read what was heard back before using it."], dont: ["Act on spoken words without the client confirming them."] } },
});
export default meta;

export const Interactive = meta.story({
  render: function Render() {
    const [v, setV] = useState("");
    return (
      <VoiceField
        label="Your own words"
        value={v}
        onChange={setV}
        placeholder="Say how you trade, or type it"
        listeningText="Listening…"
        spoken="Only trade the London session, and close everything before a rate decision."
        sayLabel="Say it"
        stopLabel="Stop"
      />
    );
  },
});
