"use client";
import { Text } from "@/ui/atoms/Text";

import type { ReactNode } from "react";
import { copy } from "@/content/copy";
import { v2 } from "@/content/setupV2";
import { GROUPS, INSTRUMENTS } from "@/domain/instruments";
import { FLOOR_DRAWDOWNS, floorFor } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import { RISK_SHARES, nearestShare, riskFromShare } from "@/domain/ownRules";
import type { Autonomy } from "@/domain/profile";
import { AmountStepper } from "@/ui/molecules/AmountStepper";
import { Chip } from "@/ui/atoms/Chip";
import { Hint } from "@/ui/molecules/Hint";
import { OptionCard } from "@/ui/molecules/OptionCard";
import { Panel } from "@/ui/atoms/Panel";
import { SectionHeader } from "@/ui/molecules/Section";
import { Segmented } from "@/ui/molecules/Segmented";

/**
 * Rule fields: each setting an Autopilot has, drawn once. Setup and "Change rules" both use these,
 * so a setting looks and reads the same when it is first chosen and when it is changed later.
 * What differs is only the note under a field: in setup, help; when changing, when the change applies.
 */

const eur = (n: number) => formatMoney(n, { cents: false });

/** Field title, the same size and place everywhere. */
export function FieldTitle({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <>
      <Text as="h3" variant="body" tone="strong" className={hint ? "" : "mb-2"}>{children}</Text>
      {hint && <Text variant="caption" tone="muted" leading="snug" className="mb-2">{hint}</Text>}
    </>
  );
}

/** Markets, one line per group. Notes on a group (hours, costs) show once something in it is picked. */
export function MarketPicker({ picked, onToggle }: { picked: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="space-y-7">
      {GROUPS.map((g) => {
        const items = INSTRUMENTS.filter((i) => i.group === g.id);
        const inUse = items.some((i) => picked.includes(i.id));
        return (
          <section key={g.id}>
            <SectionHeader as="h3">{g.label}</SectionHeader>
            <div className="flex flex-wrap gap-2">
              {items.map((i) => (
                <Chip key={i.id} label={i.symbol} badge={i.group === "fx" ? undefined : i.name} selected={picked.includes(i.id)} onToggle={() => onToggle(i.id)} />
              ))}
            </div>
            {g.note && inUse && <Hint className="mt-2 animate-[rise-in_200ms_ease-out]">{g.note}</Hint>}
          </section>
        );
      })}
    </div>
  );
}

/** The money in its account: a card with the amount in the middle. */
export function BudgetField({
  title,
  value,
  min,
  max,
  step,
  onChange,
  children,
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  children?: ReactNode;
}) {
  return (
    <Panel as="section" className="pt-3.5">
      <Text as="h3" variant="body" tone="default" className="text-center">{title}</Text>
      <div className="mt-2">
        <AmountStepper label={title} value={value} min={min} max={max} step={step} onChange={onChange} />
      </div>
      {children}
    </Panel>
  );
}

/** Most it can lose on one trade: a share of the money, shown in euros with its level. */
export function RiskField({ budget, value, onChange, children }: { budget: number; value: number; onChange: (risk: number) => void; children?: ReactNode }) {
  const t = v2.money;
  const share = nearestShare(budget, value);
  return (
    <section>
      <FieldTitle hint={t.perTradeHint}>{t.perTradeTitle}</FieldTitle>
      <Segmented
        label={t.perTradeTitle}
        value={share}
        onChange={(s) => onChange(riskFromShare(budget, s))}
        options={RISK_SHARES.map((s, i) => ({
          value: s,
          label: eur(riskFromShare(budget, s)),
          sub: `${t.levels[i]} · ${(s * 100).toLocaleString("en", { maximumFractionDigits: 1 })}%`,
        }))}
      />
      {children}
    </section>
  );
}

/** The level at which it stops and closes everything, as a fall from the money it started with. */
export function FloorField({ budget, value, onChange, children }: { budget: number; value: number; onChange: (floor: number) => void; children?: ReactNode }) {
  const t = copy.setup.risk;
  const dd = FLOOR_DRAWDOWNS.reduce((a, b) => (Math.abs(b - (1 - value / budget)) < Math.abs(a - (1 - value / budget)) ? b : a));
  return (
    <section>
      <FieldTitle>{t.floor}</FieldTitle>
      <Segmented
        label={t.floor}
        value={dd}
        onChange={(d) => onChange(floorFor(budget, d))}
        options={FLOOR_DRAWDOWNS.map((d) => ({ value: d, label: eur(floorFor(budget, d)), sub: `−${Math.round(d * 100)}%` }))}
      />
      {children}
    </section>
  );
}

/** Who presses the button: three cards, least freedom first. "Trades on its own" is earned, so it can be locked. */
export function AutonomyField({
  value,
  chosen = true,
  onChange,
  lockedLabel,
  order = ["suggest", "ask", "mandate"],
}: {
  value: Autonomy;
  /** False until the client has picked one in setup: nothing shows as selected. */
  chosen?: boolean;
  onChange: (a: Autonomy) => void;
  /** Why "Trades on its own" can't be picked yet, or undefined when it can. */
  lockedLabel?: string;
  order?: Autonomy[];
}) {
  const t = copy.setup.autonomy;
  return (
    <div role="radiogroup" aria-label={t.title} className="space-y-2.5">
      {order.map((a) => (
        <OptionCard
          key={a}
          title={t.options[a][0]}
          body={a === "ask" ? v2.autonomyAsk : t.options[a][1]}
          selected={chosen && value === a}
          locked={a === "mandate" && !!lockedLabel}
          lockedLabel={lockedLabel}
          onSelect={() => onChange(a)}
        />
      ))}
    </div>
  );
}

/** Under a field you changed: when the change takes effect. Less risk now; more risk after 24 hours. */
export function WhenItApplies({ safer, riskier, className = "mt-2" }: { safer?: boolean; riskier?: ReactNode; className?: string }) {
  if (safer === undefined) return null;
  return safer ? (
    <Hint tone="success" role="status" className={className}>Applies now.</Hint>
  ) : (
    <Hint tone="warn" role="status" className={className}>{riskier ?? "Starts in 24 hours. You can cancel."}</Hint>
  );
}
