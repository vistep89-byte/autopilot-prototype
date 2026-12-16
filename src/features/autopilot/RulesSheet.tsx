"use client";
import { Text } from "@/ui/atoms/Text";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy } from "@/content/copy";
import { v2 } from "@/content/setupV2";
import { scaledFloor, withdrawable } from "@/domain/account";
import { symbolOf } from "@/domain/instruments";
import { BUDGET, daysToEarnFreedom, isLessFreedom, isSafer } from "@/domain/mandate";
import { countOwnRules, type OwnRules } from "@/domain/ownRules";
import type { Autonomy } from "@/domain/profile";
import { formatMoney } from "@/domain/money";
import { nowIso, useApp } from "@/sim/store";
import type { Autopilot } from "@/sim/types";
import { Button } from "@/ui/atoms/Button";
import { Hint } from "@/ui/molecules/Hint";
import { InfoRow, ListGroup, NavRow, ToggleRow } from "@/ui/molecules/List";
import { Notice } from "@/ui/molecules/Notice";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { AutonomyField, BudgetField, FieldTitle, FloorField, MarketPicker, RiskField, WhenItApplies } from "@/features/rules/fields";
import { OwnRulesScreen, ownOf } from "@/features/setup/stepsV2";

const eur = (n: number) => formatMoney(n, { cents: false });

/** A group of the sheet, named as on the Rules tab, in setup order. */
function Group({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="mt-7 scroll-mt-2 first:mt-1">
      <Text as="h2" variant="headline" tone="strong" className="mb-3">{title}</Text>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

/**
 * Change anything after setup, with the same fields setup uses, in the same order.
 * Less risk applies now; more risk waits 24 hours and can be cancelled.
 * One riskier change at a time, so each one's effect can be seen on its own.
 */
/** One sheet for every change. From the Safety tab it opens on the money and its limits ("Change limits"). */
export function RulesSheet({ a, open, onClose, focus }: { a: Autopilot; open: boolean; onClose: () => void; focus?: "limits" }) {
  const { state, dispatch } = useApp();
  const opened = useRef(false);
  useEffect(() => {
    if (!open || focus !== "limits" || opened.current) return;
    opened.current = true;
    requestAnimationFrame(() => document.getElementById("rules-money")?.scrollIntoView({ block: "start" }));
  }, [open, focus]);
  const m = a.mandate;
  const live = m.mode === "live";
  const r = copy.setup.risk;
  const [risk, setRisk] = useState(m.riskPerTrade);
  const [floor, setFloor] = useState(m.floor);
  const [autonomy, setAutonomy] = useState<Autonomy>(m.autonomy);
  const [markets, setMarkets] = useState<string[]>(m.instruments);
  const [budget, setBudget] = useState(m.budget);
  const [readFirst, setReadFirst] = useState(!!a.readFirst);
  const [setAside, setSetAside] = useState(m.setAside);
  const [own, setOwn] = useState<OwnRules>(() => ownOf(m));
  const [ownOpen, setOwnOpen] = useState(false);
  // Cancel in the own-rules sheet puts back what was there when it opened.
  const [ownBefore, setOwnBefore] = useState<OwnRules>(own);
  const openOwn = () => { setOwnBefore(own); setOwnOpen(true); };
  const cancelOwn = () => { setOwn(ownBefore); setOwnOpen(false); };
  const [now] = useState(() => Date.now());
  const earnIn = daysToEarnFreedom(a, now);

  const budgetChanged = budget !== m.budget;
  const changes = budgetChanged ? [] : ([["riskPerTrade", m.riskPerTrade, risk], ["floor", m.floor, floor]] as const).filter(([, from, to]) => from !== to);
  const added = markets.filter((x) => !m.instruments.includes(x));
  const removed = m.instruments.filter((x) => !markets.includes(x));
  const ownChanged = JSON.stringify(own) !== JSON.stringify(ownOf(m));
  const canOut = withdrawable(a);
  const minBudget = Math.max(BUDGET.min, m.budget - canOut);
  const maxBudget = Math.min(BUDGET.max, m.budget + Math.floor(state.wallet / BUDGET.step) * BUDGET.step);
  const openSyms = a.trades.filter((t) => !t.closedAt).map((t) => symbolOf(t.instrument));
  const riskier = [
    risk > m.riskPerTrade && !budgetChanged,
    floor < m.floor && !budgetChanged,
    autonomy !== m.autonomy && !isLessFreedom(m.autonomy, autonomy),
    added.length > 0,
    budget > m.budget,
  ].filter(Boolean).length;
  const dirty =
    readFirst !== !!a.readFirst || setAside !== m.setAside || ownChanged || changes.length > 0 || autonomy !== m.autonomy || added.length > 0 || removed.length > 0 || budgetChanged;
  const ownCount = countOwnRules(own, m.goal);

  const save = () => {
    const at = nowIso();
    for (const [field, , value] of changes) dispatch({ type: "changeRule", id: a.id, field, value, at });
    if (autonomy !== m.autonomy) dispatch({ type: "changeAutonomy", id: a.id, value: autonomy, at });
    if (added.length || removed.length) dispatch({ type: "changeMarkets", id: a.id, value: markets, at });
    if (budgetChanged) dispatch({ type: "changeBudget", id: a.id, value: budget, at });
    if (readFirst !== !!a.readFirst) dispatch({ type: "setReadFirst", id: a.id, value: readFirst, at });
    if (setAside !== m.setAside) dispatch({ type: "setSetAside", id: a.id, value: setAside, at });
    if (ownChanged) dispatch({ type: "changeOwnRules", id: a.id, value: own, at });
    onClose();
  };
  const toggle = (id: string) => setMarkets((v) => (v.includes(id) ? (v.length > 1 ? v.filter((x) => x !== id) : v) : [...v, id]));

  return (
    <>
    <Sheet
      open={open}
      onClose={onClose}
      title={focus === "limits" ? "Change limits" : "Change rules"}
      footer={
        <SheetActions
          main={
            <Button disabled={!dirty || riskier > 1} onClick={save}>
              Save changes
            </Button>
          }
          out="Cancel"
          onOut={onClose}
        />
      }
    >
      <Group title="Markets">
        <MarketPicker picked={markets} onToggle={toggle} />
        {removed.length > 0 && (
          <Hint tone="success" role="status">
            Removing {removed.map(symbolOf).join(", ")} applies now.
            {openSyms.some((x) => removed.map(symbolOf).includes(x)) ? " The open trade there closes as planned." : ""}
          </Hint>
        )}
        {added.length > 0 && (
          <Hint tone="warn" role="status">
            Adding {added.map(symbolOf).join(", ")} starts in 24 hours. You can cancel.
          </Hint>
        )}
      </Group>

      <Group title="Money" id="rules-money">
        {live && (
          <BudgetField title={r.budget} value={budget} min={minBudget} max={maxBudget} step={BUDGET.step} onChange={setBudget}>
            {budget < m.budget && <WhenItApplies safer className="mt-2 justify-center" />}
            {budget < m.budget && <Text variant="caption" tone="muted" className="mt-1 text-center">{eur(m.budget - budget)} back to your wallet.</Text>}
            {budget > m.budget && (
              <WhenItApplies
                safer={false}
                className="mt-2"
                riskier={`Moves in 24 hours. Most it can lose: ${eur(budget - scaledFloor(m.budget, m.floor, budget))}.`}
              />
            )}
            {canOut === 0 && budget === m.budget && openSyms.length > 0 && (
              <Text variant="caption" tone="muted" leading="snug" className="mt-2 text-center">Nothing can be taken out while {openSyms.join(", ")} is open.</Text>
            )}
          </BudgetField>
        )}
        {budgetChanged ? (
          <>
            <section>
              <FieldTitle hint={v2.money.perTradeHint}>{v2.money.perTradeTitle}</FieldTitle>
              <Hint>Follows the amount: the same share of the money.</Hint>
            </section>
            <section>
              <FieldTitle>{r.floor}</FieldTitle>
              <Hint>
                {eur(m.floor)} → {eur(scaledFloor(m.budget, m.floor, budget))}, follows the amount.
              </Hint>
            </section>
          </>
        ) : (
          <>
            <RiskField budget={m.budget} value={risk} onChange={setRisk}>
              <WhenItApplies safer={risk === m.riskPerTrade ? undefined : isSafer("riskPerTrade", m.riskPerTrade, risk)} />
            </RiskField>
            <FloorField budget={m.budget} value={floor} onChange={setFloor}>
              <WhenItApplies safer={floor === m.floor ? undefined : isSafer("floor", m.floor, floor)} />
            </FloorField>
          </>
        )}
        <ListGroup footer={`${v2.money.pause(own.dailyLossX * risk)} Change these in your own rules, below.`}>
          <InfoRow label={v2.money.dayRow} value={v2.money.day(own.dailyLossX * risk)} />
          <InfoRow label={v2.money.onceRow} value={v2.money.once(own.maxOpen, risk)} />
        </ListGroup>
        <ListGroup>
          <ToggleRow label={r.setAside} sub={live ? r.setAsideHint : r.setAsideHintDemo} checked={setAside} onChange={setSetAside} />
        </ListGroup>
      </Group>

      <Group title="Who presses the button">
        <AutonomyField
          value={autonomy}
          onChange={setAutonomy}
          lockedLabel={earnIn > 0 && m.autonomy !== "mandate" ? `${copy.setup.autonomy.options.mandate[1]} Available in ${earnIn} days.` : undefined}
        />
        {autonomy !== m.autonomy && <WhenItApplies safer={isLessFreedom(m.autonomy, autonomy)} className="-mt-2" />}
        {autonomy !== "suggest" && (
          <ListGroup>
            <ToggleRow label="Read the reasons before approving" sub="You open the reasons, then approve." checked={readFirst} onChange={setReadFirst} />
          </ListGroup>
        )}
      </Group>

      <Group title={v2.ownRow}>
        <ListGroup footer="They sit inside the limits above, so changes apply now.">
          <NavRow label={ownCount ? v2.ownRowSome(ownCount) : "None yet"} sub={ownCount ? undefined : "Trading hours, exits, your own words"} onClick={openOwn} />
        </ListGroup>
      </Group>

      {riskier > 1 && (
        <Notice tone="warn" role="alert" className="mt-5">
          One riskier change at a time, so you can tell which one did what.
        </Notice>
      )}
    </Sheet>

      {/* Opens over this sheet, as a sibling, so it isn't clipped by this sheet's scroll. */}
      <Sheet
        open={open && ownOpen}
        onClose={cancelOwn}
        title={v2.ownRow}
        footer={
          <SheetActions main={<Button onClick={() => setOwnOpen(false)}>Done</Button>} out="Cancel" onOut={cancelOwn} />
        }
      >
        <OwnRulesScreen m={{ ...m, riskPerTrade: risk, own }} set={(p) => p.own && setOwn(p.own)} />
      </Sheet>
    </>
  );
}
