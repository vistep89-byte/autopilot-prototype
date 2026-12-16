"use client";
import { Text } from "@/ui/atoms/Text";
import { Stat, StatGrid } from "@/ui/molecules/Stat";

import { useEffect, useState } from "react";
import { symbolOf } from "@/domain/instruments";
import { QUICK_STREAK } from "@/domain/mandate";
import { formatMoney } from "@/domain/money";
import { nowIso, useApp } from "@/sim/store";
import type { Autopilot, TradeRequest } from "@/sim/types";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { IconCheck } from "@/ui/atoms/icons";
import { Panel } from "@/ui/atoms/Panel";
import { Notice } from "@/ui/molecules/Notice";
import { Button, ButtonStatus } from "@/ui/atoms/Button";
import { TextButton } from "@/ui/atoms/TextButton";

/** "I'm planning to…" — reasoning before acting, with a hard expiry (concept D-4). */
export function RequestCard({ a, r, onWhy }: { a: Autopilot; r: TradeRequest; onWhy: () => void }) {
  const { dispatch } = useApp();
  const deadline = Date.parse(r.createdAt) + r.ttl * 1000;
  const [left, setLeft] = useState(() => Math.max(0, Math.round((deadline - Date.now()) / 1000)));
  const [sending, setSending] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [shownAt] = useState(() => Date.now());
  const [readWhy, setReadWhy] = useState(false);
  const why = () => {
    setReadWhy(true);
    onWhy();
  };
  const nudge = (a.quickApprovals ?? 0) >= QUICK_STREAK && !a.readFirst;
  const blocked = !!a.readFirst && !readWhy;

  useEffect(() => {
    if (sending || declined) return;
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        clearInterval(t);
        dispatch({ type: "answerRequest", id: a.id, answer: "expire", at: nowIso() });
      }
    }, 1000);
    return () => clearInterval(t);
  }, [deadline, a.id, dispatch, sending, declined]);

  const answer = (answer: "approve" | "decline") => {
    if (answer === "decline") {
      // Say what declining means before the card goes, so it doesn't just vanish.
      setDeclined(true);
      setTimeout(() => dispatch({ type: "answerRequest", id: a.id, answer, at: nowIso(), readWhy }), 1600);
      return;
    }
    // The order goes to MetaTrader 5; the market can still reject it.
    setSending(true);
    const ms = Date.now() - shownAt;
    setTimeout(() => dispatch({ type: "answerRequest", id: a.id, answer, at: nowIso(), ms, readWhy }), 1400);
  };
  const sym = symbolOf(r.instrument);
  const pct = (left / r.ttl) * 100;

  return (
    <Panel as="section" tone="accent" pad="none" aria-label="Request waiting for your answer" className="overflow-hidden animate-[rise-in_350ms_ease-out]">
      <div className="h-1 bg-primary-track/40">
        <div className="h-full bg-primary transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} />
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2.5">
          <AutopilotAvatar avatar={a.identity.avatar} size={32} />
          <Text variant="caption" tone="muted" className="flex-1">{a.identity.name} needs your approval</Text>
          <Text variant="caption" tone="primary" numeric aria-live="off">
            Expires in 0:{String(left).padStart(2, "0")}
          </Text>
        </div>
        <Text variant="headline" tone="strong" voice leading="snug" className="mt-3">
          I&apos;m planning to {r.side} {sym}.
        </Text>
        <StatGrid cols={3} className="mt-3">
          <Stat label="Size" value={`${r.lots.toFixed(2)} lot`} />
          <Stat label="At risk" value={formatMoney(r.why.atRisk)} />
          <Stat label="Within limits" value="Yes" tone="gain" />
        </StatGrid>
        <Text variant="body" tone="default" leading="snug" className="mt-3">{r.why.wrongIf}</Text>
        <TextButton onClick={why} className="mt-1">Why this trade?</TextButton>
        {nudge && (
          <Notice
            tone="warn"
            role="note"
            className="mt-3"
            title={`You approved my last ${a.quickApprovals} trades in under 3 seconds each.`}
            action={
              <Text as="div" variant="body" className="flex gap-4">
                <TextButton onClick={() => dispatch({ type: "setReadFirst", id: a.id, value: true, at: nowIso() })}>
                  Show me the reasons first
                </TextButton>
                <button type="button" className="text-ink-muted" onClick={() => dispatch({ type: "dismissQuick", id: a.id })}>
                  I read them
                </button>
              </Text>
            }
          >
            You&apos;d spot a bad idea in the reasons.
          </Notice>
        )}
        {declined ? (
          <ButtonStatus className="mt-4">
            <IconCheck size={16} /> Declined. {a.identity.name} won&apos;t come back with it.
          </ButtonStatus>
        ) : sending ? (
          <ButtonStatus className="mt-4">
            <span className="size-4 animate-spin rounded-full border-2 border-ink-muted border-t-transparent" /> Sending to market…
          </ButtonStatus>
        ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button size="md" variant="secondary" onClick={() => answer("decline")}>
            Decline
          </Button>
          <Button size="md" disabled={blocked} onClick={() => answer("approve")}>
            Approve
          </Button>
        </div>
        )}
        {/* The timer already says it expires; a line here only when Approve is waiting on the reasons. */}
        {blocked && <Text variant="caption" tone="muted" className="mt-2.5 text-center">Open “Why this trade?” to approve.</Text>}
      </div>
    </Panel>
  );
}
