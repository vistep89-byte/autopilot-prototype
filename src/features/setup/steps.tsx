"use client";
import { Text, textStyle } from "@/ui/atoms/Text";

import { TimelineItem } from "@/ui/molecules/Timeline";
import { useEffect, useState, type ReactNode } from "react";
import { useApp } from "@/sim/store";

import { copy } from "@/content/copy";
import { ACCOUNT_TYPES, isStock, maxLeverage, symbolOf, type AccountType } from "@/domain/instruments";
import { describeMandate, type Mandate, type MandateIssue } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import { missingForLive, type ClientProfile } from "@/domain/profile";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { CHARACTERS, COLORS, NAME_MAX, type Identity } from "@/domain/identity";
import { Hint } from "@/ui/molecules/Hint";
import type { Answer } from "@/sim/types";
import { OptionCard } from "@/ui/molecules/OptionCard";
import { Segmented } from "@/ui/molecules/Segmented";
import { RiskNote } from "@/ui/molecules/RiskNote";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { Panel } from "@/ui/atoms/Panel";
import { InfoRow, ListGroup, NavRow } from "@/ui/molecules/List";
import { Button } from "@/ui/atoms/Button";
import { TextButton } from "@/ui/atoms/TextButton";
import { Notice } from "@/ui/molecules/Notice";
import { SectionHeader } from "@/ui/molecules/Section";
import { MarketPicker } from "@/features/rules/fields";

export type StepProps = {
  m: Mandate;
  set: (patch: Partial<Mandate>) => void;
  profile: ClientProfile;
  issues: MandateIssue[];
  wallet: number;
  /** Which of the no-default choices the client has made. */
  answered: Answer[];
};

const join = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** Live trading needs the account checks; US stocks also need W-8BEN, which only matters once markets are picked. */
export function liveBlockers(profile: ClientProfile, instruments: string[]) {
  return missingForLive(profile, instruments, isStock);
}

const eur = (n: number) => formatMoney(n, { cents: false });

export function StepHeader({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="mb-5">
      <Text as="h2" variant="title" tone="strong" leading="tight">{title}</Text>
      <Text variant="body" tone="muted" leading="snug" className="mt-1.5">{lead}</Text>
    </div>
  );
}

export function IssueNote({ issue }: { issue?: MandateIssue }) {
  if (!issue) return null;
  return (
    <Hint tone="error" size="body" className="mt-2">
      {issue.message}
    </Hint>
  );
}

/* ── Part 1 · Practice or real money ───────────────────────── */
/** First, because it changes what every later step means: virtual or real euros, wallet or not. */
export function StartStep({ m, set, profile, answered }: StepProps) {
  const t = copy.setup.start;
  const { dispatch } = useApp();
  const missing = liveBlockers(profile, []);
  const locked = missing.length > 0;
  // Shown for a moment once the checks are finished from here, so the change on the card has a reason next to it.
  // It goes after a few seconds: the open card says the rest.
  const [unlocked, setUnlocked] = useState(false);
  useEffect(() => {
    if (!unlocked) return;
    const t = setTimeout(() => setUnlocked(false), 4000);
    return () => clearTimeout(t);
  }, [unlocked]);
  return (
    <>
      <StepHeader title={t.title} lead={t.lead} />
      <div role="radiogroup" aria-label={t.title} className="space-y-2.5">
        <OptionCard
          title={t.options.demo[0]}
          body={t.options.demo[1]}
          selected={answered.includes("mode") && m.mode === "demo"}
          onSelect={() => set({ mode: "demo" })}
        />
        <OptionCard
          title={t.options.live[0]}
          body={t.options.live[1]}
          selected={answered.includes("mode") && m.mode === "live"}
          locked={locked}
          lockedLabel={`${t.lockedLive} ${join(missing.map((c) => t.checks[c]))}.`}
          onSelect={() => set({ mode: "live" })}
        />
      </div>
      {locked && (
        <>
          <Hint className="mt-3">{t.lockedHint}</Hint>
          {/* In the broker's app this opens the checks in My Profile; here it finishes them at once. */}
          <TextButton
            onClick={() => {
              missing.forEach((check) => dispatch({ type: "completeCheck", check }));
              setUnlocked(true);
            }}
            className="ml-6 mt-1"
          >
            {t.finishChecks}
          </TextButton>
        </>
      )}
      {unlocked && !locked && (
        <Hint tone="success" role="status" className="mt-3 animate-[rise-in_250ms_ease-out]">{t.checksDone}</Hint>
      )}
      {answered.includes("mode") && m.mode === "live" && (
        <Notice tone="warn" className="mt-4 animate-[rise-in_250ms_ease-out]">{t.liveWarning}</Notice>
      )}
    </>
  );
}

/* ── Part 3 · Markets ──────────────────────────────────────── */
export function MarketsStep({ m, set, profile, leverageNote, warning }: StepProps & { leverageNote?: string; warning?: string }) {
  const t = copy.setup.markets;
  const { dispatch } = useApp();
  const picked = m.instruments;
  const needsW8 = m.mode === "live" && liveBlockers(profile, picked).includes("w8ben");
  const toggle = (id: string) =>
    set({ instruments: picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id] });
  return (
    <>
      <StepHeader title={t.title} lead={t.lead} />

      {/* No suggested set in the first version: on what basis to suggest, and when to hide it, is still open. */}
      {/* One line per group: its name and its markets. Trading hours and costs show only once something in the group
          is picked, and leverage is said once, for the whole selection, in the summary below. */}
      <MarketPicker picked={picked} onToggle={toggle} />

      {/* Picked: a summary card. Nothing picked: a plain info line, like the other hints, so it can't be mistaken for a field. */}
      <div aria-live="polite" className="mt-6">
        {picked.length > 0 ? (
          <Panel as="section">
            <Text variant="body" tone="strong">{t.selected(picked.length)}</Text>
            <Text variant="body" tone="default" leading="snug" className="mt-1">{picked.map(symbolOf).join(", ")}</Text>
            <Hint className="mt-2">{leverageNote ?? t.leverageNote(maxLeverage(picked))}</Hint>
            {warning && <Hint tone="warn" className="mt-2">{warning}</Hint>}
          </Panel>
        ) : (
          <Hint size="body">{t.emptyHint}</Hint>
        )}
      </div>
      {needsW8 && (
        <Notice
          tone="warn"
          role="alert"
          title={t.w8Title}
          className="mt-3"
          action={
            <Text as="div" variant="body" className="flex gap-5">
              <TextButton onClick={() => dispatch({ type: "completeCheck", check: "w8ben" })}>{t.w8Sign}</TextButton>
              <TextButton onClick={() => set({ instruments: picked.filter((x) => !isStock(x)) })}>{t.w8Remove}</TextButton>
            </Text>
          }
        >
          {t.w8Body}
        </Notice>
      )}
    </>
  );
}

/* ── Part 4 · Money and limits (the step itself is RiskStepV2) ── */
/** Two layers of loss: the account is the hard maximum; the stop level is a target. */
export function LossLayers({ budget, floor, title }: { budget: number; floor: number; title?: string }) {
  const t = copy.setup.risk;
  const floorPct = (floor / budget) * 100;
  const hatch = "bg-[repeating-linear-gradient(135deg,#e9b9c7_0_4px,#fbeef2_4px_8px)]";
  return (
    // A read-only picture of the two choices above, drawn as a stacked bar (square ends, two blocks, no handle)
    // so it can't be mistaken for a slider. It changes when the choices above change.
    <Panel as="section" className="mt-6" aria-label={title ?? t.layersTitle}>
      <Text as="h3" variant="body" tone="strong">{title ?? t.layersTitle}</Text>
      <Text as="div" variant="caption" tone="muted" numeric className="mt-3 flex justify-between" aria-hidden>
        <span>€0</span>
        <span>{eur(budget)} today</span>
      </Text>
      <div className="mt-1 flex h-6 gap-0.5" aria-hidden>
        <div className={`rounded-l-md transition-[width] duration-300 ${hatch}`} style={{ width: `${floorPct}%` }} />
        <div className="flex-1 rounded-r-md bg-ink-strong" />
      </div>
      <div className="relative mt-1.5 h-4" aria-hidden>
        <Text
          as="span"
          variant="caption"
          weight="medium"
          numeric
          tone="primary"
          className={`absolute whitespace-nowrap transition-[left] duration-300 ${floorPct > 70 ? "-translate-x-full" : "-translate-x-1/2"}`}
          style={{ left: `${floorPct}%` }}
        >
          {t.stopsAt(floor)}
        </Text>
      </div>
      <Text as="ul" variant="body" leading="snug" className="mt-3 space-y-2">
        {/* ds-allow: legend swatches match the bar's square ends */}
        <li className="flex gap-2.5"><span aria-hidden className="mt-1 size-3 shrink-0 rounded-sm bg-ink-strong" /><Text as="span" tone="default">{t.floorLine(budget, floor)}</Text></li>
        {/* ds-allow: legend swatches match the bar's square ends */}
        <li className="flex gap-2.5"><span aria-hidden className={`mt-1 size-3 shrink-0 rounded-sm ${hatch}`} /><Text as="span" tone="default">{t.guaranteed(budget)}</Text></li>
      </Text>
    </Panel>
  );
}

/* ── Part 6 · Check and start ──────────────────────────────── */
/**
 * The review. Looks and account type live here as defaults with "Change", not as steps:
 * someone new shouldn't have to pick a shape or Raw vs Classic before they've seen it trade.
 */
export function EngageStep({
  m,
  set,
  wallet,
  issues,
  identity,
  setIdentity,
  nameIssue,
  onGo,
  children,
  rulesRow,
}: StepProps & {
  identity: Identity;
  setIdentity: (patch: Partial<Identity>) => void;
  nameIssue: string | null;
  onGo: (step: number) => void;
  /** Setup v2 adds its sections under the mandate sentence. */
  children?: ReactNode;
  /** The last row of the list under it: the door to your own rules. */
  rulesRow?: ReactNode;
}) {
  const t = copy.setup.engage;
  const account: AccountType = m.account ?? "raw";
  const [sheet, setSheet] = useState<null | "identity" | "account">(null);
  // Cancel puts back the look it had when the sheet opened.
  const [lookBefore, setLookBefore] = useState(identity);
  const openLook = () => { setLookBefore(identity); setSheet("identity"); };
  const cancelLook = () => { setIdentity(lookBefore); setSheet(null); };
  const demo = m.mode === "demo";
  const next = demo ? t.nextDemo : t.nextLive;
  const example = account === "raw" ? t.rawExample : t.classicExample;
  return (
    <>
      <StepHeader title={t.title} lead={t.lead} />

      {issues.length > 0 && (
        <Notice tone="warn" role="alert" title={t.fixFirst} className="mb-4">
          <ul className="space-y-1.5">
            {issues.map((i) => (
              <Text as="li" variant="body" tone="default" leading="snug" key={i.field} className="flex items-start gap-3">
                <span className="flex-1">{i.message}</span>
                <TextButton onClick={() => onGo(i.field === "instruments" ? 2 : 3)}>{t.fix}</TextButton>
              </Text>
            ))}
          </ul>
        </Notice>
      )}

      <Panel as="figure">
        <figcaption className="flex items-center gap-3">
          <AutopilotAvatar avatar={identity.avatar} size={48} />
          <Text as="span" variant="body-lg" tone="strong" className="min-w-0 flex-1">{identity.name.trim() || "…"}</Text>
          <TextButton onClick={openLook} aria-label={`${t.customize}: ${t.meet}`}>
            {t.customize}
          </TextButton>
        </figcaption>
        {nameIssue && <Text variant="caption" tone="loss" role="alert" className="mt-2">{nameIssue}</Text>}
        <Text as="blockquote" variant="body-lg" tone="strong" voice leading="snug" className="mt-3.5">“{describeMandate(m)}”</Text>
      </Panel>

      {children}

      {/* Each row opens where it is changed, like any settings list; the value sits under the name. */}
      <ListGroup className="mt-4">
        <NavRow
          label={t.moneyRow}
          sub={demo ? t.demoMoney(m.budget) : `${t.liveMoney(m.budget)} · ${t.wallet} ${formatMoney(wallet)} → ${formatMoney(wallet - m.budget)}`}
          action={t.change}
          onClick={() => onGo(3)}
        />
        <NavRow label={t.costRow} sub={`${ACCOUNT_TYPES[account].label} · ${t.costSub[account]}`} action={t.change} onClick={() => setSheet("account")} />
        {rulesRow}
      </ListGroup>

      <section className="mt-6" aria-label={t.nextTitle}>
        <SectionHeader as="h3">{t.nextTitle}</SectionHeader>
        <ol className="space-y-4">
          {next.map(([when, what], i) => (
            <TimelineItem key={when} dot={i === 0 ? "primary" : "next"} last={i === next.length - 1} y={10.5} gap={16}>
              <Text variant="body" tone="strong">{when}</Text>
              <Text variant="body" tone="muted" leading="snug">{what}</Text>
            </TimelineItem>
          ))}
        </ol>
      </section>

      <RiskNote className="mt-6" />

      {/* Changes show as you make them; Save keeps them, Cancel puts back the old look. */}
      <Sheet
        open={sheet === "identity"}
        onClose={cancelLook}
        title={t.lookSheet}
        footer={
          <SheetActions
            main={
              <Button onClick={() => setSheet(null)} disabled={!!nameIssue}>
                {t.save}
              </Button>
            }
            out="Cancel"
            onOut={cancelLook}
          />
        }
      >
        <IdentityStep identity={identity} setIdentity={setIdentity} nameIssue={nameIssue} inSheet />
      </Sheet>

      <Sheet open={sheet === "account"} onClose={() => setSheet(null)} title={t.accountSheet} footer={<SheetActions out="Done" onOut={() => setSheet(null)} />}>
        <Segmented
          label={t.accountTitle}
          value={account}
          onChange={(account) => set({ account })}
          options={(Object.keys(ACCOUNT_TYPES) as AccountType[]).map((k) => ({ value: k, label: ACCOUNT_TYPES[k].label, sub: k === "raw" ? t.recommended : undefined }))}
        />
        <ListGroup className="mt-4">
          <InfoRow label="Platform" value={demo ? t.demoAccount : t.liveAccount} />
          <InfoRow label="Currency · leverage" value="EUR · up to 1:30" />
          <InfoRow label="Trading costs" value={ACCOUNT_TYPES[account].cost} />
          <InfoRow label="On a 0.03-lot EURUSD trade" value={example} />
        </ListGroup>
        <Text variant="caption" tone="muted" leading="snug" className="mt-3">{t.accountHint}</Text>
      </Sheet>
    </>
  );
}

/* ── Its name and look: a sheet from the review, not a step. Look only. ── */
export function IdentityStep({
  identity,
  setIdentity,
  nameIssue,
  inSheet,
}: {
  identity: Identity;
  setIdentity: (patch: Partial<Identity>) => void;
  nameIssue: string | null;
  inSheet?: boolean;
}) {
  const t = copy.setup.identity;
  return (
    <>
      {inSheet ? <Text variant="body" tone="muted" leading="snug" className="-mt-2 mb-4 text-center">{t.lead}</Text> : <StepHeader title={t.title} lead={t.lead} />}

      {/* Live preview: the avatar and its name, as they appear on its card and in notifications */}
      <div className="flex flex-col items-center py-2" aria-live="polite">
        <AutopilotAvatar avatar={identity.avatar} size={96} />
        <Text variant="headline" tone="strong" className="mt-2">{identity.name.trim() || "…"}</Text>
      </div>

      <section className="mt-5">
        <Text as="h3" variant="body" tone="strong" className="mb-2">{t.character}</Text>
        <div role="radiogroup" aria-label={t.character} className="grid grid-cols-6 gap-2">
          {CHARACTERS.map((name, i) => {
            const on = identity.avatar.character === i;
            return (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={name}
                onClick={() => setIdentity({ avatar: { ...identity.avatar, character: i } })}
                className={`grid aspect-square place-items-center rounded-card transition-[box-shadow,transform] duration-150 active:scale-95 ${
                  on ? "bg-surface shadow-[0_0_0_2px_var(--ap-text-strong)]" : "bg-surface-sunken"
                }`}
              >
                <AutopilotAvatar avatar={{ character: i, color: identity.avatar.color }} size={36} />
              </button>
            );
          })}
        </div>
        <Text as="h3" variant="body" tone="strong" className="mb-2 mt-4">{t.color}</Text>
        <div role="radiogroup" aria-label={t.color} className="flex justify-between">
          {COLORS.map((c, i) => {
            const on = identity.avatar.color === i;
            return (
              <button
                key={c.name}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={c.name}
                onClick={() => setIdentity({ avatar: { ...identity.avatar, color: i } })}
                className={`size-9 rounded-full transition-transform active:scale-90 ${on ? "ring-2 ring-ink-strong ring-offset-2" : ""}`}
                style={{ background: c.hex }}
              />
            );
          })}
        </div>
      </section>

      <section className="mt-5">
        <Text as="label" variant="body" tone="strong" htmlFor="ap-name" className="mb-2 block">{t.name}</Text>
        <input
          id="ap-name"
          value={identity.name}
          maxLength={NAME_MAX + 4}
          autoComplete="off"
          onChange={(e) => setIdentity({ name: e.target.value })}
          className={`h-14 w-full rounded-tile border bg-surface px-4 ${textStyle({ variant: "body-lg", tone: "strong" })} outline-none focus:border-link focus:ring-1 focus:ring-link ${nameIssue ? "border-loss" : "border-line"}`}
        />
        {nameIssue ? (
          <Text variant="caption" tone="loss" role="alert" className="mt-1.5">{nameIssue}</Text>
        ) : (
          <Text variant="caption" tone="muted" className="mt-1.5">{t.nameHint}</Text>
        )}
      </section>

    </>
  );
}
