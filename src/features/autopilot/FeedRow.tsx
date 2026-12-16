"use client";
import { Text } from "@/ui/atoms/Text";

import type { FeedItem } from "@/sim/types";
import { TimelineItem } from "@/ui/molecules/Timeline";

/** FeedRow — one line of activity on the timeline: what it did, in its own voice when it speaks. */
export function FeedRow({ item, onOpen, last = false }: { item: FeedItem; onOpen?: () => void; last?: boolean }) {
  const d = new Date(item.at);
  const today = new Date().toDateString() === d.toDateString();
  const when = today
    ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const dot = item.kind === "skip" || item.kind === "quiet" ? "quiet" : item.voice ? "primary" : "muted";
  const body = (
    <>
      {item.voice ? <Text variant="body-lg" tone="strong" voice leading="snug">{item.text}</Text> : <Text variant="body" tone="default">{item.text}</Text>}
      <Text variant="caption" tone="muted" numeric className="mt-0.5">
        {when}
        {onOpen && <Text as="span" tone="link"> · Why?</Text>}
      </Text>
    </>
  );
  return (
    // Centre of the first text line: 10px padding plus half a line (body-lg 24, body 21).
    <TimelineItem dot={dot} last={last} y={item.voice ? 22 : 20.5} className="py-2.5">
      {onOpen ? (
        <button type="button" onClick={onOpen} className="block w-full text-left">{body}</button>
      ) : (
        body
      )}
    </TimelineItem>
  );
}
