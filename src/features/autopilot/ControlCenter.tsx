"use client";
import { Text } from "@/ui/atoms/Text";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { symbolOf } from "@/domain/instruments";
import { AUTONOMY_LABEL, AUTONOMY_ORDER, daysToEarnFreedom } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import { describePending } from "@/sim/describe";
import { nowIso, useApp } from "@/sim/store";
import type { Autopilot } from "@/sim/types";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { Button } from "@/ui/atoms/Button";
import { IconCheck, IconClock, IconLock, IconPause, IconPlay } from "@/ui/atoms/icons";
import { NavBar } from "@/ui/organisms/NavBar";
import { RiskNote } from "@/ui/molecules/RiskNote";
import { HaltBanner } from "./HaltBanner";
import { StatusPill } from "./StatusPill";
import { TextButton } from "@/ui/atoms/TextButton";
import { ChoiceRow, ListGroup, TextRow } from "@/ui/molecules/List";

const eur = (n: number) => formatMoney(n, { cents: false });

type Level = "yes" | "you" | "never";
type Row = { what: string; level: Level; detail: string };

/** The permission model, read from the Autopilot's own rules: what it may do, what needs you, what it never does. */
export function permissions(a: Autopilot): Row[] {
  const m = a.mandate;
  // A detail line only where it carries a value. The lock and the legend already say "never".
  const open: Row =
    m.autonomy === "suggest"
      ? { what: "Open a trade", level: "you", detail: "You place each one" }
      : m.autonomy === "ask"
        ? { what: "Open a trade", level: "you", detail: "After you approve" }
        : { what: "Open a trade", level: "yes", detail: "Within your limits" };
  const profit = m.setAside && m.mode === "live";
  return [
    open,
    { what: "Markets", level: "yes", detail: m.instruments.map(symbolOf).join(", ") },
    { what: "Risk on one trade", level: "yes", detail: `Up to ${eur(m.riskPerTrade)}` },
    { what: "Close its trades", level: "yes", detail: "" },
    { what: "Stop for good", level: "yes", detail: `At ${eur(m.floor)}` },
    { what: "Step back to only suggesting", level: "yes", detail: "After losing 10% of its money" },
    { what: "Send profit to your wallet", level: profit ? "yes" : "never", detail: profit ? "50% of each new high" : "" },
    { what: "Move a stop further away", level: "never", detail: "" },
    { what: "Add to a losing trade", level: "never", detail: "" },
    { what: "Take money from your wallet", level: "never", detail: "" },
    { what: "Ask you to add money to save a trade", level: "never", detail: "" },
    { what: "Change its own rules", level: "never", detail: "" },
  ];
}

const LEVEL = {
  yes: { icon: IconCheck, cls: "text-gain", label: "Can" },
  you: { icon: IconClock, cls: "text-ink", label: "Needs you" },
  never: { icon: IconLock, cls: "text-ink-muted", label: "Never" },
} as const;

export function ControlCenter({ focusId }: { focusId?: string }) {
  const { state, dispatch } = useApp();
  const live = state.autopilots.filter((a) => a.status !== "stopped");
  const [id, setId] = useState(() => (live.find((a) => a.id === focusId) ?? live[0])?.id);
  const [now] = useState(() => Date.now());
  const a = state.autopilots.find((x) => x.id === id);
  const running = state.autopilots.filter((x) => x.status === "running");

  return (
    <>
      <NavBar title="Control center" back={focusId ? `/autopilot/${focusId}` : "/autopilot"} />
      {/* 20 pt under the bar, as on every flow screen: the grey card needs air above it. */}
      <div className="space-y-6 px-5 pt-5 pb-10">
        <HaltBanner />

        {/* Emergency: one tap, every Autopilot */}
        <section className={`rounded-card bg-surface-sunken p-4 ${state.halt ? "hidden" : ""}`}>
          <Text variant="body" tone="strong">
            {running.length === 0 ? "Nothing is trading right now." : `${running.length} ${running.length === 1 ? "Autopilot is" : "Autopilots are"} trading`}
          </Text>
          {running.length > 0 && (
            <div className="mt-3">
              <Button variant="secondary" size="md" onClick={() => dispatch({ type: "pauseAll", at: nowIso() })}>
                <IconPause size={18} /> Pause all
              </Button>
            </div>
          )}
        </section>

        {live.length > 1 && (
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5" role="tablist" aria-label="Autopilots">
            {live.map((x) => (
              <Text
                as="button"
                variant="body"
                tone={x.id === id ? "onColor" : "strong"}
                key={x.id}
                type="button"
                role="tab"
                aria-selected={x.id === id}
                onClick={() => setId(x.id)}
                className={`flex shrink-0 items-center gap-2 rounded-full py-2 pl-2 pr-4 ${x.id === id ? "bg-ink-strong" : "bg-surface-muted"}`}
              >
                <AutopilotAvatar avatar={x.identity.avatar} size={28} /> {x.identity.name}
              </Text>
            ))}
          </div>
        )}

        {a ? (
          <Permissions a={a} now={now} />
        ) : (
          <Text variant="body" tone="muted">
            {state.autopilots.length === 0
              ? "No Autopilots to control yet."
              : state.autopilots.length === 1
                ? `${state.autopilots[0].identity.name} is stopped, so there is nothing left to control.`
                : "Every Autopilot is stopped, so there is nothing left to control."}
          </Text>
        )}

        <RiskNote />
      </div>
    </>
  );
}

function Permissions({ a, now }: { a: Autopilot; now: number }) {
  const { dispatch } = useApp();
  const name = a.identity.name;
  const router = useRouter();
  const earnIn = daysToEarnFreedom(a, now);
  return (
    <section className="space-y-5">
      <div className="flex items-center gap-3">
        <AutopilotAvatar avatar={a.identity.avatar} size={44} />
        <div className="flex-1">
          <Text variant="headline" tone="strong">{name}</Text>
          <StatusPill status={a.status} mode={a.mandate.mode} />
        </div>
        <Text as={Link} href={`/autopilot/${a.id}?sheet=rules`} variant="body" tone="link">Change</Text>
      </div>

      <div>
        {/* The same single choice as everywhere else; picking one opens Change rules, where it applies. */}
        <div role="radiogroup" aria-label="How much it does on its own">
          <ListGroup title="How much it does on its own" footer="More freedom starts after 24 hours.">
            {AUTONOMY_ORDER.map((v) => (
              <ChoiceRow
                key={v}
                label={AUTONOMY_LABEL[v]}
                sub={v === "mandate" && a.mandate.autonomy !== v && earnIn > 0 ? `Available in ${earnIn} days` : undefined}
                selected={a.mandate.autonomy === v}
                onSelect={() => router.push(`/autopilot/${a.id}?sheet=rules`)}
              />
            ))}
          </ListGroup>
        </div>
        {a.pending && (
          <Text variant="caption" tone="default" className="mt-2 flex items-center justify-between gap-3 rounded-tile bg-surface-sunken px-3 py-2">
            <span>{describePending(a.pending)}, from {new Date(a.pending.effectiveAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
            <TextButton onClick={() => dispatch({ type: "cancelPending", id: a.id, at: nowIso() })}>Cancel</TextButton>
          </Text>
        )}
      </div>

      <div>
        <ListGroup as="ul" title={`What ${name} may do`}>
          {permissions(a).map((r) => {
            const L = LEVEL[r.level];
            return (
              <li key={r.what}>
                <TextRow lead={<L.icon size={18} className={L.cls} aria-label={L.label} />} label={r.what} sub={r.detail} />
              </li>
            );
          })}
        </ListGroup>
        <Text variant="caption" tone="muted" className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {(Object.keys(LEVEL) as Level[]).map((k) => {
            const L = LEVEL[k];
            return <span key={k} className="inline-flex items-center gap-1"><L.icon size={13} className={L.cls} /> {L.label}</span>;
          })}
        </Text>
      </div>

      {a.status !== "stopped" && (
        <div className="space-y-2.5">
          {a.status === "running" ? (
            <Button variant="secondary" onClick={() => dispatch({ type: "setStatus", id: a.id, status: "paused", at: nowIso() })}>
              <IconPause size={20} /> Pause {name}
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => dispatch({ type: "setStatus", id: a.id, status: "running", at: nowIso() })}>
              <IconPlay size={18} /> Resume {name}
            </Button>
          )}
          <Text as={Link} href={`/autopilot/${a.id}?sheet=stop`} variant="body" tone="loss" className="block py-3 text-center">Stop {name}</Text>
        </div>
      )}
    </section>
  );
}
