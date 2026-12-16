"use client";
import { Text } from "@/ui/atoms/Text";

import { useState } from "react";
import { copy } from "@/content/copy";
import { v2 } from "@/content/setupV2";
import { INSTRUMENTS, SMALLEST_TRADE_RISK, maxLeverage, nameOf } from "@/domain/instruments";
import { FLOOR_DRAWDOWNS, BUDGET, floorFor, type Mandate, type MandateIssue } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import {
  GOAL_STYLE,
  HOLD_LABEL,
  HOLD_SHORT,
  HOURS_LABEL,
  HOURS_SHORT,
  countOwnRules,
  defaultOwnRules,
  nearestShare,
  riskFromShare,
  type Hold,
  type Hours,
  type OwnRules,
  type Playbook,
} from "@/domain/ownRules";
import type { FeedbackRule } from "@/domain/feedback";
import { PLAYBOOK_EXAMPLE, compilePlaybook, openQuestions, resolvedText } from "@/domain/playbook";
import { defaultAutonomy, goalConflict, prefillGoal, type Autonomy, type Goal } from "@/domain/profile";
import { Button } from "@/ui/atoms/Button";
import { Chip } from "@/ui/atoms/Chip";
import { ChoiceRow, InfoRow, ListGroup, NavRow, TextRow, ToggleRow } from "@/ui/molecules/List";
import { Notice } from "@/ui/molecules/Notice";
import { Panel } from "@/ui/atoms/Panel";
import { SectionHeader } from "@/ui/molecules/Section";
import { Tag } from "@/ui/atoms/Tag";
import { TextButton } from "@/ui/atoms/TextButton";
import { IconCheck, IconPencil } from "@/ui/atoms/icons";
import { OptionCard } from "@/ui/molecules/OptionCard";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { VoiceField } from "@/ui/molecules/VoiceField";
import { IssueNote, LossLayers, MarketsStep, StepHeader, type StepProps } from "./steps";
import { AutonomyField, BudgetField, FloorField, RiskField } from "@/features/rules/fields";

const eur = (n: number) => formatMoney(n, { cents: false });
export const ownOf = (m: Mandate): OwnRules => m.own ?? defaultOwnRules(m.goal);

/** Markets picked whose smallest trade risks more than the per-trade limit. */
export function tooSmallFor(m: Mandate): string[] {
  return m.instruments.filter((i) => (SMALLEST_TRADE_RISK[i] ?? 0) > m.riskPerTrade);
}

/** Setup v2 adds one check to today's: a market it can't trade at this risk blocks the money step. */
export function v2Issues(m: Mandate): MandateIssue[] {
  const small = tooSmallFor(m);
  return small.length ? [{ field: "riskPerTrade", message: v2.money.tooSmall(nameOf(small[0]), SMALLEST_TRADE_RISK[small[0]]) }] : [];
}

/* ── 2 · Goal: the same four answers, each saying how it trades ─────────── */
export function GoalStepV2({ m, set, profile, answered, ack, setAck }: StepProps & { ack: boolean; setAck: (v: boolean) => void }) {
  const t = copy.setup.goal;
  const pre = prefillGoal(profile);
  const chosen = answered.includes("goal");
  const order = [pre, ...(Object.keys(t.options) as Goal[]).filter((g) => g !== pre)];
  const pick = (g: Goal) => {
    // The holding rule follows the goal until the client sets it themselves.
    const own = m.own ? { ...m.own, hold: GOAL_STYLE[g].hold } : undefined;
    set({ goal: g, ...(own ? { own } : {}) });
    setAck(false);
  };
  return (
    <>
      <StepHeader title={t.title} lead={v2.goalLead} />
      <div role="radiogroup" aria-label={t.title} className="space-y-2.5">
        {order.map((g) => (
          <OptionCard key={g} title={t.options[g][0]} body={t.options[g][1]} selected={chosen && m.goal === g} onSelect={() => pick(g)}>
            <Tag size="md" className="mt-2">{GOAL_STYLE[g].line}</Tag>
          </OptionCard>
        ))}
      </div>
      {chosen && goalConflict(m.goal) && (
        <Notice
          tone="warn"
          role="alert"
          className="mt-4"
          title={t.conflictTitle}
          action={
            <div className="flex gap-2">
              <Button size="sm" variant="dark" onClick={() => pick(pre === "preserve" ? "steady" : pre)}>
                {t.conflictBack}
              </Button>
              <Button size="sm" variant={ack ? "secondary" : "outline"} aria-pressed={ack} onClick={() => setAck(!ack)}>
                {ack ? "✓ " : ""}
                {t.conflictContinue}
              </Button>
            </div>
          }
        >
          {goalConflict(m.goal)}
        </Notice>
      )}
    </>
  );
}

/* ── 3 · Markets: today's step, plus a note when a market can't trade at the default risk ── */
export function MarketsStepV2(props: StepProps) {
  const { m } = props;
  const small = tooSmallFor(m);
  return (
    <>
      {/* The warning is about the picked markets, so it sits in their summary, under the leverage line. */}
      <MarketsStep
        {...props}
        leverageNote={v2.markets.leverageNote(maxLeverage(m.instruments))}
        warning={small.length > 0 ? v2.markets.tooSmall(nameOf(small[0]), SMALLEST_TRADE_RISK[small[0]]) : undefined}
      />
    </>
  );
}

/* ── 4 · Money: risk as a share, and the two limits set for you ─────────── */
export function RiskStepV2({ m, set, issues, wallet }: StepProps) {
  const t = copy.setup.risk;
  const own = ownOf(m);
  const demo = m.mode === "demo";
  const share = nearestShare(m.budget, m.riskPerTrade);
  const dd = FLOOR_DRAWDOWNS.reduce((a, b) => (Math.abs(b - (1 - m.floor / m.budget)) < Math.abs(a - (1 - m.floor / m.budget)) ? b : a));
  return (
    <>
      <StepHeader title={t.title} lead={t.lead} />

      <BudgetField
        title={demo ? t.budgetDemo : t.budget}
        value={m.budget}
        {...BUDGET}
        onChange={(budget) => set({ budget, floor: floorFor(budget, dd), riskPerTrade: riskFromShare(budget, share) })}
      >
        <Text variant="caption" tone="muted" leading="snug" className="mt-2 text-center">{demo ? t.budgetHintDemo : t.budgetHintLive(formatMoney(wallet))}</Text>
        <IssueNote issue={issues.find((i) => i.field === "budget")} />
      </BudgetField>

      <div className="mt-5">
        <RiskField budget={m.budget} value={m.riskPerTrade} onChange={(riskPerTrade) => set({ riskPerTrade })}>
          <IssueNote issue={issues.find((i) => i.field === "riskPerTrade")} />
        </RiskField>
      </div>

      <ListGroup className="mt-5" footer={`${v2.money.pause(own.dailyLossX * m.riskPerTrade)} ${v2.money.change}`}>
        <InfoRow label={v2.money.dayRow} value={v2.money.day(own.dailyLossX * m.riskPerTrade)} />
        <InfoRow label={v2.money.onceRow} value={v2.money.once(own.maxOpen, m.riskPerTrade)} />
      </ListGroup>

      <div className="mt-5">
        <FloorField budget={m.budget} value={m.floor} onChange={(floor) => set({ floor })}>
          <IssueNote issue={issues.find((i) => i.field === "floor")} />
        </FloorField>
      </div>

      <LossLayers budget={m.budget} floor={m.floor} title={demo ? t.layersTitleDemo : undefined} />

      <ListGroup className="mt-5">
        <ToggleRow label={t.setAside} sub={demo ? t.setAsideHintDemo : t.setAsideHint} checked={m.setAside} onChange={(setAside) => set({ setAside })} />
      </ListGroup>
    </>
  );
}

/* ── 5 · Who presses the button: one line more, "no answer, no trade" ───── */
export function AutonomyStepV2({ m, set, profile, answered }: StepProps) {
  const t = copy.setup.autonomy;
  const rec = defaultAutonomy(profile);
  const order = [rec, ...(Object.keys(t.options) as Autonomy[]).filter((a) => a !== rec)];
  return (
    <>
      <StepHeader title={t.title} lead={t.lead} />
      <AutonomyField
        value={m.autonomy}
        chosen={answered.includes("autonomy")}
        order={order}
        lockedLabel={`${t.options.mandate[1]} ${t.locked}.`}
        onChange={(autonomy) => set({ autonomy })}
      />
      <Notice title="How it earns more freedom" className="mt-5">
        After a track record you approve of, Autopilot may <em>offer</em> to step up. It never does so by itself. If losses reach your threshold, it steps down and pauses automatically.
      </Notice>
    </>
  );
}

/* ── 6 · Check and start: what it always does, and the door to your own rules ── */
export function CheckExtrasV2({ m }: { m: Mandate }) {
  const own = ownOf(m);
  return (
    <>
      <Panel as="section" tone="outline" className="mt-4" aria-label={v2.always.title}>
        <SectionHeader as="h3">{v2.always.title}</SectionHeader>
        <ul className="space-y-2">
          {v2.always.items(own.dailyLossX * m.riskPerTrade, own.maxOpen, own.weekends).map((x) => (
            <Text as="li" variant="body" tone="default" leading="snug" key={x} className="flex gap-2.5">
              <IconCheck size={17} className="mt-0.5 shrink-0 text-gain" /> {x}
            </Text>
          ))}
        </ul>
      </Panel>
    </>
  );
}

/** The door to your own rules, as the last row of the check screen's list. */
export function OwnRulesRow({ m, onRules }: { m: Mandate; onRules: () => void }) {
  const n = countOwnRules(ownOf(m), m.goal);
  return <NavRow label={v2.ownRow} sub={n ? v2.ownRowSome(n) : v2.ownRowEmpty} action={n ? copy.setup.engage.change : v2.ownRowAdd} onClick={onRules} />;
}

/* ── Your own rules: one iOS settings list, every rule optional and stricter-only ── */
type Pick = { key: keyof OwnRules; title: string; options: { value: OwnRules[keyof OwnRules]; label: string }[] };

/** The words part of "Your own rules": one card on the same screen that changes in place — ask, type, check, done. */
export type WordsMode = "idle" | "edit" | "review";
export type WordsState = {
  mode: WordsMode;
  setMode: (mode: WordsMode) => void;
  text: string;
  setText: (s: string) => void;
  answers: Record<string, string>;
  setAnswers: (a: Record<string, string>) => void;
  voice: boolean;
  setVoice: (v: boolean) => void;
};

function CardHead({ title, action, onAction }: { title: string; action: string; onAction: () => void }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <Text as="h3" variant="body-lg" tone="strong">{title}</Text>
      <TextButton onClick={onAction}>{action}</TextButton>
    </div>
  );
}

function WordsSection({ m, pb, rows, w }: { m: Mandate; pb: Playbook | null; rows: string[]; w: WordsState }) {
  const t = v2.rules;
  const start = (voice: boolean) => {
    w.setVoice(voice);
    w.setMode("edit");
  };
  // The field is open from the start: type into it, or tap the mic in it. Cancel only when editing rules you have.
  if (w.mode === "edit" || (w.mode === "idle" && !pb))
    return (
      <Panel as="section" className="mt-5" aria-label={t.wordsTitle}>
        {w.mode === "edit" ? (
          <CardHead title={t.wordsTitle} action={v2.words.cancel} onAction={() => w.setMode("idle")} />
        ) : (
          <Text as="h3" variant="body-lg" tone="strong">{t.wordsTitle}</Text>
        )}
        <Text variant="caption" tone="muted" leading="snug" className="mt-1">{t.wordsBody}</Text>
        <WordsScreen text={w.text} setText={w.setText} voice={w.voice} />
      </Panel>
    );
  if (w.mode === "review")
    return (
      <Panel as="section" className="mt-5" aria-label={v2.readBack.title}>
        <CardHead title={v2.readBack.title} action={t.edit} onAction={() => w.setMode("edit")} />
        <Text variant="caption" tone="muted" leading="snug" className="mt-1">{v2.readBack.lead}</Text>
        <ReadBackScreen m={m} text={w.text} answers={w.answers} setAnswers={w.setAnswers} />
      </Panel>
    );
  if (pb)
    return (
      <ListGroup className="mt-6" title={t.fromWords}>
        <ol className="space-y-2 px-4 py-3.5">
          {rows.map((r, i) => (
            <Text as="li" variant="body" tone="default" leading="snug" key={r} className="flex gap-2.5">
              <Text as="span" tone="muted" numeric className="w-4 shrink-0">{i + 1}</Text>
              {r}
            </Text>
          ))}
        </ol>
        <Text as="button" variant="body" tone="link"
          type="button"
          onClick={() => {
            w.setText(pb.text);
            w.setAnswers(pb.answers);
            start(false);
          }}
          className="flex min-h-12 w-full items-center gap-2 px-4 py-3 active:bg-surface-sunken"
        >
          <IconPencil size={17} /> {t.edit}
        </Text>
      </ListGroup>
    );
  return null;
}

/** Own rules that differ from the defaults, as [label, value]: the Rules tab and "Change rules" list these. */
/** Where a rule from a note came from: the trade and its day, or the weekly summary. */
export function feedbackSource(r: FeedbackRule): string {
  return r.symbol ? v2.notes.fromTrade(r.symbol, new Date(r.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })) : v2.notes.fromWeek;
}

export function ownRuleLines(m: Mandate): [string, string][] {
  const t = v2.rules;
  const own = ownOf(m);
  const d = defaultOwnRules(m.goal);
  const out: [string, string][] = [];
  if (own.hours !== d.hours) out.push([t.hours, HOURS_SHORT[own.hours]]);
  if (own.weekends !== d.weekends) out.push([t.weekends, own.weekends ? "Yes" : "No"]);
  if (own.hold !== d.hold) out.push([t.hold, HOLD_SHORT[own.hold]]);
  if (own.minReward !== d.minReward) out.push([t.reward, own.minReward ? t.rewardX(own.minReward) : t.rewardAi]);
  if (own.breakeven !== d.breakeven) out.push([t.breakeven, own.breakeven ? "On" : "Off"]);
  if (own.trail !== d.trail) out.push([t.trail, own.trail ? "On" : "Off"]);
  if (own.perDay !== d.perDay) out.push([t.perDay, own.perDay ? String(own.perDay) : t.noLimit]);
  if (own.leverageCap !== d.leverageCap) out.push([t.leverage, own.leverageCap ? `1:${own.leverageCap}` : t.leverageMax]);
  if (own.perCurrency !== d.perCurrency) out.push([t.perCurrency, own.perCurrency ? "On" : "Off"]);
  if (own.direction !== d.direction) out.push([t.buyOnly, own.direction === "buy" ? "On" : "Off"]);
  return out;
}

/** `words` is the in-place "describe how you trade" card of setup. Without it (changing rules later) the rules from
 *  your words are listed, read-only. */
export function OwnRulesScreen({ m, set, words }: { m: Mandate; set: (patch: Partial<Mandate>) => void; words?: WordsState }) {
  const t = v2.rules;
  const own = ownOf(m);
  const put = (patch: Partial<OwnRules>) => set({ own: { ...own, ...patch } });
  const [pick, setPick] = useState<Pick | null>(null);
  const lev = maxLeverage(m.instruments) || 30;
  const pb = own.playbook;

  const picks: Record<string, Pick> = {
    hours: { key: "hours", title: t.hours, options: (Object.keys(HOURS_LABEL) as Hours[]).map((h) => ({ value: h, label: HOURS_LABEL[h] })) },
    hold: { key: "hold", title: t.hold, options: (Object.keys(HOLD_LABEL) as Hold[]).map((h) => ({ value: h, label: HOLD_LABEL[h] })) },
    minReward: { key: "minReward", title: t.reward, options: [null, 1.5, 2, 3].map((x) => ({ value: x, label: x ? t.rewardX(x) : t.rewardAi })) },
    maxOpen: { key: "maxOpen", title: t.maxOpen, options: [1, 2, 3, 5].map((x) => ({ value: x, label: `${x} · ${eur(x * m.riskPerTrade)} at risk` })) },
    perDay: { key: "perDay", title: t.perDay, options: [null, 1, 3, 5].map((x) => ({ value: x, label: x ? String(x) : t.noLimit })) },
    dailyLossX: { key: "dailyLossX", title: t.dayLoss, options: [2, 3, 5].map((x) => ({ value: x, label: `${eur(x * m.riskPerTrade)} · ${x} losing trades` })) },
    leverageCap: {
      key: "leverageCap",
      title: t.leverage,
      options: [null, 10, 5, 2].filter((x) => x === null || x < lev).map((x) => ({ value: x, label: x ? `1:${x}` : `1:${lev} · ${t.leverageMax}` })),
    },
  };
  const label = (key: string) => picks[key].options.find((o) => o.value === own[key as keyof OwnRules])?.label ?? "";
  const rows = pb ? pb.rules.filter((r) => !r.refused).map((r) => resolvedText(r, pb.answers)) : [];

  return (
    <>
      <Text variant="body" tone="muted" leading="snug">{t.lead(m.riskPerTrade, own.dailyLossX * m.riskPerTrade, m.floor)}</Text>

      {words ? (
        <WordsSection m={m} pb={pb} rows={rows} w={words} />
      ) : (
        rows.length > 0 && (
          <ListGroup className="mt-6" title={t.fromWords}>
            <ol className="space-y-2 px-4 py-3.5">
              {rows.map((r, i) => (
                <Text as="li" variant="body" tone="default" leading="snug" key={r} className="flex gap-2.5">
                  <Text as="span" tone="muted" numeric className="w-4 shrink-0">{i + 1}</Text>
                  {r}
                </Text>
              ))}
            </ol>
          </ListGroup>
        )
      )}

      {(own.feedback?.length ?? 0) > 0 && (
        <ListGroup className="mt-6" title={t.fromNotes}>
          {own.feedback!.map((r) => (
            <TextRow
              key={r.id}
              label={r.text}
              sub={feedbackSource(r)}
              action={
                <TextButton onClick={() => put({ feedback: own.feedback!.filter((x) => x.id !== r.id) })}>{v2.notes.remove}</TextButton>
              }
            />
          ))}
        </ListGroup>
      )}

      <ListGroup className="mt-6" title={t.when}>
        <NavRow label={t.hours} value={HOURS_SHORT[own.hours]} onClick={() => setPick(picks.hours)} />
        <ToggleRow label={t.weekends} sub={t.weekendsSub} checked={own.weekends} onChange={(weekends) => put({ weekends })} />
        <NavRow label={t.hold} value={HOLD_SHORT[own.hold]} onClick={() => setPick(picks.hold)} />
        <ToggleRow label={t.buyOnly} sub={t.buyOnlySub} checked={own.direction === "buy"} onChange={(on) => put({ direction: on ? "buy" : "both" })} />
      </ListGroup>

      <ListGroup className="mt-6" title={t.exits}>
        <NavRow label={t.reward} value={label("minReward")} onClick={() => setPick(picks.minReward)} />
        <ToggleRow label={t.breakeven} sub={t.breakevenSub} checked={own.breakeven} onChange={(breakeven) => put({ breakeven })} />
        <ToggleRow label={t.trail} sub={t.trailSub} checked={own.trail} onChange={(trail) => put({ trail })} />
      </ListGroup>

      <ListGroup className="mt-6" title={t.much}>
        <NavRow label={t.maxOpen} value={String(own.maxOpen)} onClick={() => setPick(picks.maxOpen)} />
        <NavRow label={t.perDay} value={label("perDay")} onClick={() => setPick(picks.perDay)} />
        <NavRow label={t.dayLoss} value={eur(own.dailyLossX * m.riskPerTrade)} onClick={() => setPick(picks.dailyLossX)} />
        <NavRow label={t.leverage} value={own.leverageCap ? `1:${own.leverageCap}` : `1:${lev}`} onClick={() => setPick(picks.leverageCap)} />
        <ToggleRow label={t.perCurrency} sub={t.perCurrencySub} checked={own.perCurrency} onChange={(perCurrency) => put({ perCurrency })} />
      </ListGroup>

      <Sheet open={!!pick} onClose={() => setPick(null)} title={pick?.title} footer={<SheetActions out="Cancel" onOut={() => setPick(null)} />}>
        {pick && (
          <div role="radiogroup" aria-label={pick.title}>
          <ListGroup>
            {pick.options.map((o) => {
              return (
                <ChoiceRow
                  key={String(o.value)}
                  label={o.label}
                  selected={own[pick.key] === o.value}
                  onSelect={() => {
                    put({ [pick.key]: o.value } as Partial<OwnRules>);
                    setPick(null);
                  }}
                />
              );
            })}
          </ListGroup>
          </div>
        )}
      </Sheet>
    </>
  );
}

/* ── In your own words: type or say it ──────────────────────────────────── */
export function WordsScreen({ text, setText, voice }: { text: string; setText: (s: string) => void; voice: boolean }) {
  const t = v2.words;
  return (
    <>
      <VoiceField
        label={t.title}
        value={text}
        onChange={setText}
        placeholder={t.placeholder}
        listeningText={t.listening}
        spoken={PLAYBOOK_EXAMPLE}
        sayLabel={v2.rules.say}
        stopLabel={t.stop}
        startListening={voice}
        className="mt-3"
      />
      {!text && (
        <TextButton onClick={() => setText(PLAYBOOK_EXAMPLE)} className="mt-3">
          {t.example}
        </TextButton>
      )}
    </>
  );
}

/* ── What I understood: the read-back is what runs, never the text ──────── */
export function ReadBackScreen({
  m,
  text,
  answers,
  setAnswers,
}: {
  m: Mandate;
  text: string;
  answers: Record<string, string>;
  setAnswers: (a: Record<string, string>) => void;
}) {
  const t = v2.readBack;
  const own = ownOf(m);
  const c = compilePlaybook(text);
  const mk = c.market && !m.instruments.includes(c.market.id) ? c.market : null;
  const lev = mk ? (INSTRUMENTS.find((i) => i.id === mk.id)?.leverage ?? 1) : 0;
  const stopAns = answers.stop;
  const stopRule = c.rules.find((r) => r.id === "stop");
  const stopPct = stopRule && !stopRule.ask ? Number(stopRule.text.match(/(\d+(?:\.\d+)?)%/)?.[1]) : stopAns === "s3" ? 3 : stopAns === "s5" ? 5 : null;
  const name = c.market?.name ?? "the market";
  let n = 0;
  return (
    <>
      {mk && (
        <Notice
          tone="warn"
          title={t.marketQ(mk.name)}
          className="mt-3"
          action={
            <div className="flex gap-2">
              {[
                { id: "add", label: t.addMarket(mk.name) },
                { id: "skip", label: t.leaveOut },
              ].map((o) => (
                <AnswerPill key={o.id} label={o.label} on={answers.market === o.id} onClick={() => setAnswers({ ...answers, market: o.id })} />
              ))}
            </div>
          }
        >
          {t.marketBody(lev)}
        </Notice>
      )}

      <ListGroup as="ol" className="mt-3">
        {c.rules.map((r) => {
          const refused = !!r.refused;
          const num = refused ? null : ++n;
          const pick = answers[r.id] ?? r.ask?.default;
          return (
            <li key={r.id} className="flex gap-3 px-4 py-3.5">
              <Text
                as="span"
                variant="caption"
                numeric
                tone={refused ? "primary" : "strong"}
                aria-hidden
                // ds-allow: numbered rule badge: amber marks a rule that still has a question
                className={`mt-px grid size-6 shrink-0 place-items-center rounded-full ${refused ? "bg-primary-tint" : r.ask && !pick ? "bg-warn-tint" : "bg-surface-muted"}`}
              >
                {refused ? "!" : num}
              </Text>
              <div className="min-w-0 flex-1">
                {refused ? (
                  <>
                    <Text variant="body" tone="strong" weight="semibold">{t.refused}: “{r.from}”</Text>
                    <Text variant="body" tone="default" leading="snug" className="mt-0.5">{r.refused}</Text>
                  </>
                ) : (
                  <>
                    <Text variant="body" tone="strong" leading="snug">{r.ask ? (pick ? resolvedText(r, answers) : r.ask.question) : r.text}</Text>
                    {r.from && (
                      <Text variant="caption" tone="muted" className="mt-0.5">
                        {t.from} “{r.from}”
                      </Text>
                    )}
                    {r.ask && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {r.ask.options.map((o) => (
                          <AnswerPill key={o.id} label={o.label} on={pick === o.id} onClick={() => setAnswers({ ...answers, [r.id]: o.id })} />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ListGroup>

      {c.unread.length > 0 && (
        <Panel as="section" tone="outline" className="mt-3">
          <Text variant="body" tone="strong">{t.unreadTitle}</Text>
          {c.unread.map((u) => (
            <Text variant="body" tone="default" key={u} className="mt-1 italic">“{u}”</Text>
          ))}
          <Text variant="caption" tone="muted" className="mt-1.5">{t.unreadBody}</Text>
        </Panel>
      )}

      <Panel as="section" tone="outline" className="mt-3">
        <SectionHeader as="h3">{t.limitsTitle}</SectionHeader>
        <Text variant="body" tone="default" leading="snug">{stopPct ? t.sizeWithStop(name, stopPct, m.riskPerTrade) : t.sizeAi(m.riskPerTrade)}</Text>
        <Text variant="body" tone="default" leading="snug" className="mt-1">{t.limitsLine(own.dailyLossX * m.riskPerTrade, m.floor)}</Text>
        {m.mode === "live" && <Text variant="caption" tone="muted" leading="snug" className="mt-1.5">{t.practiceFirst}</Text>}
      </Panel>
    </>
  );
}

function AnswerPill({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return <Chip label={label} selected={on} onToggle={onClick} />;
}

/** What blocks "Use these rules": unanswered questions, and a new market not yet decided. */
export function readBackBlocked(m: Mandate, text: string, answers: Record<string, string>): number {
  const c = compilePlaybook(text);
  const mk = c.market && !m.instruments.includes(c.market.id);
  return openQuestions(c.rules, answers) + (mk && !answers.market ? 1 : 0);
}

/** Saves the confirmed rules: the read-back, not the text, is what Autopilot runs. */
export function confirmPlaybook(m: Mandate, text: string, answers: Record<string, string>): Partial<Mandate> {
  const c = compilePlaybook(text);
  const add = c.market && !m.instruments.includes(c.market.id) && answers.market === "add" ? [c.market.id] : [];
  const playbook: Playbook = { text, rules: c.rules, answers, addMarkets: add };
  return { own: { ...ownOf(m), playbook }, instruments: [...m.instruments, ...add] };
}
