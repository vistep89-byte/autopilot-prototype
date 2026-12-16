"use client";
import { Text } from "@/ui/atoms/Text";
/* ds-allow-file: draws iOS's own lock screen and notification banners, not the app, so it uses Apple's sizes and colours */

import Image from "next/image";
import { useMemo, useState } from "react";
import { initialState } from "@/sim/presets";
import { GROUPS, type Note } from "./catalogue";
import { BRAND } from "@/content/brand";

/** Notes about Atlas's own trades take their time from those trades, so they match its week and its page. */
const FROM_TRADE: Record<string, { trade: string; at: "openedAt" | "closedAt" }> = {
  bought: { trade: "atlas-open-t1", at: "openedAt" },
  loss: { trade: "atlas-t14", at: "closedAt" },
  won: { trade: "atlas-t13", at: "closedAt" },
};

/** iOS's own way: 08:45 today, Yesterday, then the weekday, then the date. */
function when(iso: string, now: number): string {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const back = Math.round((day(new Date(now)) - day(d)) / 86_400_000);
  if (back <= 0) return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (back === 1) return "Yesterday";
  if (back < 7) return d.toLocaleDateString("en-GB", { weekday: "short" });
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** The notification set, shown where it really lives: on the lock screen. */
export function LockScreen() {
  const [now] = useState(() => Date.now());
  const ago = useMemo(() => {
    const trades = initialState("one", new Date(now).toISOString()).autopilots[0].trades;
    const out: Record<string, string> = {};
    for (const [id, f] of Object.entries(FROM_TRADE)) {
      const iso = trades.find((t) => t.id === f.trade)?.[f.at];
      if (iso) out[id] = when(iso, now);
    }
    return out;
  }, [now]);
  const today = new Date(now).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  return (
    <div data-lock className="no-scrollbar min-h-0 flex-1 overflow-y-auto bg-[radial-gradient(120%_80%_at_50%_0%,#7a1030_0%,#490618_45%,#1a0309_100%)] text-white">
      <Text as="div" variant="body" weight="semibold" className="flex h-[47px] items-end justify-between px-8 pb-1.5">
        <span>{BRAND}</span>
        <Text as="span" variant="caption" className="opacity-80">Notifications</Text>
      </Text>
      <div className="pt-6 text-center">
        <Text variant="body-lg" weight="medium" className="opacity-90">{today}</Text>
        {/* iOS lock-screen clock: system type, outside the app scale. */}
        <Text weight="semibold" className="text-[84px] leading-none tracking-tight">9:41</Text>
      </div>
      <div className="space-y-6 px-3 pb-16 pt-6">
        {GROUPS.map((g) => (
          <section key={g.title}>
            {/* Who gets the group is said once, next to its title, not on every card. */}
            <h2 className="flex items-baseline justify-between px-2 pb-2">
              <Text as="span" variant="body" weight="semibold">{g.title}</Text>
              <Text as="span" variant="caption" className="opacity-70">{g.lead}</Text>
            </h2>
            <ul className="space-y-2">
              {g.notes.map((n) => <Notification key={n.id} n={ago[n.id] ? { ...n, ago: ago[n.id] } : n} />)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function Notification({ n }: { n: Note }) {
  return (
    <li className="overflow-hidden rounded-[22px] bg-white/85 text-[#1c1c1e] shadow-[0_2px_12px_rgba(0,0,0,.25)] backdrop-blur">
      {/* A full load, so the scenario in the link is applied. */}
      <a href={n.href} className="flex gap-3 p-3.5 active:bg-white">
        <Image src="/icon-192.png" alt="" width={38} height={38} className="size-[38px] shrink-0 rounded-[9px]" />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <Text as="span" variant="body" weight="semibold" className="truncate">{n.title}</Text>
            <Text as="span" variant="caption" className="shrink-0 text-[#6b6b70]">{n.ago}</Text>
          </span>
          <Text as="span" variant="body" leading="snug" className="mt-0.5 block">{n.body}</Text>
        </span>
      </a>
      {n.actions && (
        <div className="grid grid-cols-2 border-t border-black/10">
          {n.actions.map((x, i) => (
            <span key={x.label} className={`py-2.5 text-center text-body ${i ? "border-l border-black/10 font-semibold text-[#0078fc]" : "text-[#1c1c1e]"}`}>
              {x.label}
            </span>
          ))}
        </div>
      )}
    </li>
  );
}
