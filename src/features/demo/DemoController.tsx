"use client";
import { Text } from "@/ui/atoms/Text";

import { useRouter } from "next/navigation";
import { copy } from "@/content/copy";
import { PRESETS } from "@/sim/presets";
import { useApp } from "@/sim/store";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { IconChevronRight } from "@/ui/atoms/icons";
import { ListGroup, NavRow } from "@/ui/molecules/List";

/** Reviewer shortcut: jump to any moment of the story without waiting for markets. */
export function DemoController({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { dispatch } = useApp();
  const router = useRouter();
  return (
    <Sheet open={open} onClose={onClose} title={copy.demo.title} footer={<SheetActions out="Done" onOut={onClose} />}>
      <Text variant="body" tone="muted" leading="snug" className="mb-4 text-center">{copy.demo.lead}</Text>
      <ListGroup as="ul">
        {PRESETS.map((p) => (
          <li key={p.name}>
            <NavRow
              label={p.label}
              sub={p.hint}
              onClick={() => {
                dispatch({ type: "loadPreset", preset: p.name, now: new Date().toISOString() });
                onClose();
                router.push(p.route);
              }}
            />
          </li>
        ))}
      </ListGroup>
      <a href="/notifications" className="mt-3 flex items-center gap-3 rounded-card px-4 py-3.5 ring-1 ring-inset ring-hairline active:bg-surface-sunken">
        <span className="flex-1">
          <Text as="span" variant="body-lg" tone="strong" className="block">Notifications</Text>
          <Text as="span" variant="caption" tone="muted" className="block">Every notification it sends, on the lock screen</Text>
        </span>
        <IconChevronRight size={18} className="text-ink-muted" />
      </a>
    </Sheet>
  );
}
