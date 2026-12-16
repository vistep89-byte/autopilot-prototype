import Link from "next/link";
import type { ReactNode } from "react";
import { Sparkline } from "@/ui/atoms/charts";
import { Money, Percent } from "@/ui/atoms/Money";
import { Panel } from "@/ui/atoms/Panel";
import { Text } from "@/ui/atoms/Text";
import { Facts } from "@/ui/molecules/Facts";
import { Notice } from "@/ui/molecules/Notice";

/**
 * AutopilotCard — one Autopilot in the list, in the same order as its own page:
 * who it is and how it is now, the result, then how it got there.
 *
 *   avatar · name · status            result € · return %
 *   Trades · Won · Running            sparkline
 *   note (only when something needs a look)
 */
export function AutopilotCard({
  href,
  avatar,
  name,
  status,
  net,
  percent,
  facts,
  curve,
  note,
}: {
  href: string;
  avatar: ReactNode;
  name: string;
  status: ReactNode;
  net: number;
  percent: number;
  /** Empty before the first closed trade: the card says so instead. */
  facts: [ReactNode, ReactNode][];
  curve: number[];
  note?: { tone: "info" | "warn"; text: ReactNode };
}) {
  return (
    <Panel as={Link} href={href} tone="raised" pad="none" interactive className="px-4 py-3.5">
      <div className="flex items-center gap-3">
        {avatar}
        {/* Name and status sit within the avatar's height, as one block. */}
        <div className="min-w-0 flex-1">
          <Text variant="body-lg" tone="strong" leading="tight" className="truncate">{name}</Text>
          <div className="-mt-px">{status}</div>
        </div>
        <div className="text-right">
          <Money as="p" value={net} variant="headline" tone="loss" leading="tight" />
          <Percent as="p" value={percent} variant="caption" className="mt-0.5" />
        </div>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        {facts.length === 0 ? <Text variant="caption" tone="muted">No trades yet</Text> : <Facts items={facts} />}
        <Sparkline values={curve} />
      </div>
      {note && (
        <Notice size="sm" tone={note.tone} className="mt-2.5">
          {note.text}
        </Notice>
      )}
    </Panel>
  );
}
