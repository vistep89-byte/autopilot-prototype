"use client";
import { Money } from "@/ui/atoms/Money";
import { Text } from "@/ui/atoms/Text";

import Link from "next/link";
import { formatMoney } from "@/domain/money";
import { useApp } from "@/sim/store";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { IconBell, IconChat, IconChevronRight, IconCopy, IconDown, IconMore, IconPlus, IconTransfer } from "@/ui/atoms/icons";
import { DemoTrigger } from "@/ui/atoms/DemoTrigger";
import { useToast } from "@/ui/molecules/Toast";
import { Panel } from "@/ui/atoms/Panel";
import { TextButton } from "@/ui/atoms/TextButton";
import { IconButton } from "@/ui/atoms/IconButton";
import { BRAND } from "@/content/brand";

/** The broker's app account home, rebuilt from the App Store frames. Unchanged except one new row. */
export function TradingHome() {
  const { state } = useApp();
  const [toast, say] = useToast();
  const existing = (what: string) => () => say(`${what} works as in the ${BRAND} app today. This prototype only adds the Autopilot.`);
  // Money an Autopilot will take in its 24 hours: still the client's, but no longer free to spend.
  const reserved = state.autopilots.reduce((s, a) => s + (a.pending?.field === "budget" ? a.pending.value - a.pending.from : 0), 0);
  const live = state.autopilots.filter((a) => a.mandate.mode === "live");
  const tx = [
    ...live
      .flatMap((a) => [
        { label: `Transfer to ${a.identity.name}`, at: a.createdAt, amount: -a.mandate.budget },
        ...(a.stoppedAt && a.returned ? [{ label: `Back from ${a.identity.name}`, at: a.stoppedAt, amount: a.returned }] : []),
      ])
      .sort((x, y) => y.at.localeCompare(x.at))
      .map(({ at, ...t }) => ({ ...t, date: dayLabel(at) })),
    { label: "Withdrawal", date: "05 Dec 2026", amount: -50 },
    { label: "Deposit", date: "02 Dec 2026", amount: 2500 },
  ];

  return (
    <div className="pb-6">
      <header className="flex items-center justify-between px-3 pt-1">
        <DemoTrigger label={state.profile.name}>
          <Text as="span" variant="body-lg" tone="strong">{state.profile.name}</Text>
        </DemoTrigger>
        <div className="flex items-center text-ink-strong">
          <IconButton label="Support chat" onClick={existing("Support chat")} className="!text-inherit"><IconChat size={22} /></IconButton>
          <Link aria-label="Notifications" href="/notifications" className="grid size-11 place-items-center"><IconBell size={22} /></Link>
        </div>
      </header>

      <Text as="div" variant="caption" weight="medium" caps className="mt-2 grid grid-cols-2 text-center">
        <Text as="span" tone="primary" className="border-b-2 border-primary pb-2">Wallets</Text>
        <Text as="span" tone="muted" className="border-b border-hairline pb-2">Accounts</Text>
      </Text>

      <section className="px-5 pt-6 text-center">
        <Text variant="body" tone="default">EUR Wallet</Text>
        <Text variant="display" tone="strong" numeric className="mt-2">{formatMoney(state.wallet)}</Text>
        <Text variant="caption" tone="muted" className="mt-1">Reserved: {formatMoney(reserved)}{reserved > 0 ? " · for an Autopilot, in 24 hours" : ""}</Text>
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
          <span className="size-1.5 rounded-full bg-primary" />
          <span className="size-1.5 rounded-full bg-primary-track" />
        </div>
        <div className="mt-5 grid grid-cols-4 gap-2">
          {[
            { label: "Deposit", Icon: IconPlus, primary: true },
            { label: "Withdraw", Icon: IconDown },
            { label: "Transfer", Icon: IconTransfer },
            { label: "More", Icon: IconMore },
          ].map(({ label, Icon, primary }) => (
            <Text as="button" variant="caption" tone="default" key={label} type="button" onClick={existing(label)} className="flex flex-col items-center gap-1.5">
              <span className={`grid size-12 place-items-center rounded-full ${primary ? "bg-primary text-white" : "text-primary ring-1 ring-inset ring-primary-track"}`}>
                <Icon size={22} />
              </span>
              {label}
            </Text>
          ))}
        </div>
      </section>

      {state.autopilots.length > 0 && (
        <div className="mt-6 px-4">
        <Panel as={Link} href="/autopilot" tone="raised" pad="none" interactive className="flex items-center gap-3 px-4 py-3">
          <div className="flex -space-x-2">
            {state.autopilots.slice(0, 3).map((a) => (
              <AutopilotAvatar key={a.id} avatar={a.identity.avatar} size={30} ring />
            ))}
          </div>
          <span className="flex-1">
            <Text as="span" variant="body" tone="strong" className="block">
              {state.autopilots.length === 1 ? "1 Autopilot" : `${state.autopilots.length} Autopilots`}
            </Text>
            <Text as="span" variant="caption" tone="muted" className="block">
              {statusSummary(state.autopilots.map((a) => a.status))}
            </Text>
          </span>
          <IconChevronRight size={18} className="text-ink-muted" />
        </Panel>
        </div>
      )}

      <div className="mt-6 px-5">
        {/* As in the live app: a small blue link with a chevron, right under the actions. */}
        <TextButton size="caption" onClick={existing("Transaction history")}>
          View Transaction History <IconChevronRight size={14} />
        </TextButton>
      </div>
      {/* ds-allow: the broker's own Trading tab, drawn as the live app draws it (edge to edge), not one of ours */}
      <dl className="mt-3 divide-y divide-hairline border-y border-hairline px-5">
        <div className="flex items-center justify-between py-3">
          <Text as="dt" variant="body" tone="default">Number</Text>
          <Text as="dd" variant="body" tone="strong" numeric className="flex items-center gap-2">SF4431175 <IconCopy size={16} className="text-ink-muted" /></Text>
        </div>
        {tx.map((t, i) => (
          <div key={i} className="flex items-center justify-between py-3">
            <dt>
              <Text as="span" variant="body" tone="strong" className="block">{t.label}</Text>
              <Text as="span" variant="caption" tone="muted" className="block">{t.date}</Text>
            </dt>
            <dd className="text-right">
              <Money value={t.amount} variant="body" tone={t.amount > 0 ? "gain" : "strong"} className="block" />
              <Text as="span" variant="caption" tone="muted" className="block">No commission</Text>
            </dd>
          </div>
        ))}
      </dl>
      {toast}
    </div>
  );
}

function statusSummary(statuses: string[]): string {
  const count = (s: string) => statuses.filter((x) => x === s).length;
  return (["running", "paused", "stopped"] as const)
    .filter((s) => count(s) > 0)
    .map((s) => `${count(s)} ${s}`)
    .join(" · ");
}

function dayLabel(iso: string): string {
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) return "Today";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
