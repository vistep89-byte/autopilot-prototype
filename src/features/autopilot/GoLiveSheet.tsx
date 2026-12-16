"use client";
import { Text } from "@/ui/atoms/Text";

import { useState } from "react";
import { SMALLEST_TRADE_RISK, isStock, symbolOf } from "@/domain/instruments";
import { BUDGET, scaleRisk } from "@/domain/mandate";
import { missingForLive, type ProfileCheck } from "@/domain/profile";
import { formatMoney } from "@/domain/money";
import { nowIso, useApp } from "@/sim/store";
import type { Autopilot } from "@/sim/types";
import { AmountStepper } from "@/ui/molecules/AmountStepper";
import { HoldButton } from "@/ui/molecules/HoldButton";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { Panel } from "@/ui/atoms/Panel";
import { Notice } from "@/ui/molecules/Notice";
import { InfoRow, ListGroup, NavRow } from "@/ui/molecules/List";
import { TextButton } from "@/ui/atoms/TextButton";
import { BRAND } from "@/content/brand";

const eur = (n: number) => formatMoney(n, { cents: false });

/** The step from practice to real money: smaller start suggested, same rules, a deliberate hold to confirm. */
export function GoLiveSheet({ a, open, onClose }: { a: Autopilot; open: boolean; onClose: () => void }) {
  const { state, dispatch } = useApp();
  const m = a.mandate;
  const max = Math.min(BUDGET.max, Math.floor(state.wallet / BUDGET.step) * BUDGET.step);
  const [budget, setBudget] = useState(() => Math.max(BUDGET.min, Math.min(max, BUDGET.min)));
  const floor = Math.round(budget * (m.floor / m.budget));
  const perTrade = Math.min(scaleRisk(m.riskPerTrade, m.budget, budget), budget - floor);
  const tooSmall = m.instruments.filter((i) => (SMALLEST_TRADE_RISK[i] ?? 0) > perTrade);
  const share = (n: number, of: number) => `${+((n / of) * 100).toFixed(1)}%`;
  const missing = missingForLive(state.profile, m.instruments, isStock);
  if (missing.length) return <BeforeRealMoney a={a} missing={missing} open={open} onClose={onClose} />;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Move to real money"
      footer={
        <SheetActions
          main={
            <HoldButton
              label={`Hold to move ${eur(budget)}`}
              holdingLabel="Keep holding…"
              onComplete={() => {
                dispatch({ type: "goLive", id: a.id, budget, at: nowIso() });
                onClose();
              }}
            />
          }
          out="Keep practising"
          onOut={onClose}
        />
      }
    >
      <Text variant="body" tone="default" leading="snug">
        Same rules, scaled to the money. Start smaller than you practised; you can add more later.
      </Text>
      <Panel as="section" pad="none" className="mt-4 px-4 pb-4 pt-3">
        <Text variant="body" tone="default" className="text-center">In your wallet: {formatMoney(state.wallet)}</Text>
        <div className="mt-2">
          <AmountStepper label="Amount" value={budget} min={BUDGET.min} max={max} step={BUDGET.step} onChange={setBudget} />
        </div>
      </Panel>
      <ListGroup className="mt-4">
        <InfoRow label="Most it can lose in total" value={eur(budget - floor)} />
        <InfoRow label="Most it can lose on one trade" value={eur(perTrade)} />
        <InfoRow label="In practice" value={`${eur(m.riskPerTrade)} of ${eur(m.budget)} · ${share(m.riskPerTrade, m.budget)}`} />
        <InfoRow label="Practice results" value="Kept, shown apart" />
      </ListGroup>
      {tooSmall.length > 0 && (
        <Notice tone="warn" role="note" className="mt-3">
          At {eur(perTrade)} a trade it can&apos;t trade {tooSmall.map(symbolOf).join(", ")}: the smallest trade risks about {eur(SMALLEST_TRADE_RISK[tooSmall[0]])}. More money raises the limit.
        </Notice>
      )}
    </Sheet>
  );
}

const CHECKS: Record<ProfileCheck, [string, string, string]> = {
  verified: ["Verify your identity", "A photo of your ID and a selfie. Usually a few minutes.", "Verify"],
  appropriate: ["Take the Appropriateness Test", "EU rules: a check that CFDs suit you. About 5 minutes.", "Start"],
  w8ben: ["Sign the W-8BEN form", "A US tax form, needed for US stocks. Signed in the app.", "Sign"],
};

/**
 * Practice is open to everyone; real money waits for what the broker must check first.
 * Each step opens the broker's app existing flow in the profile; in this prototype it completes at once.
 */
function BeforeRealMoney({ a, missing, open, onClose }: { a: Autopilot; missing: ProfileCheck[]; open: boolean; onClose: () => void }) {
  const { dispatch } = useApp();
  const stocks = a.mandate.instruments.filter(isStock);
  return (
    <Sheet open={open} onClose={onClose} title="Before real money" footer={<SheetActions out="Keep practising" onOut={onClose} />}>
      <Text variant="body" tone="default" leading="snug">
        {a.identity.name} is ready. {BRAND} needs {missing.length === 1 ? "one thing" : `${missing.length} things`} first.
      </Text>
      <ListGroup as="ul" className="mt-4">
        {missing.map((c) => (
          <li key={c}>
            <NavRow label={CHECKS[c][0]} sub={CHECKS[c][1]} action={CHECKS[c][2]} onClick={() => dispatch({ type: "completeCheck", check: c })} />
          </li>
        ))}
      </ListGroup>
      {missing.includes("w8ben") && (
        <TextButton onClick={() => dispatch({ type: "changeMarkets", id: a.id, value: a.mandate.instruments.filter((x) => !isStock(x)), at: nowIso() })} className="mt-3 w-full justify-center py-2">
          Or leave out {stocks.map(symbolOf).join(", ")} for now
        </TextButton>
      )}
    </Sheet>
  );
}
