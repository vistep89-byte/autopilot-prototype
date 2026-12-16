"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { copy } from "@/content/copy";
import { symbolOf } from "@/domain/instruments";
import { formatMoney } from "@/domain/money";
import { changeSince, netResult, resultCurve, totals, winRate } from "@/domain/performance";
import type { Autopilot } from "@/sim/types";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { AutopilotCard } from "@/ui/organisms/AutopilotCard";
import { ApprovalBanner } from "@/ui/molecules/ApprovalBanner";
import { Change, ResultHeader } from "@/ui/molecules/ResultHeader";
import { IconPlus, IconShield } from "@/ui/atoms/icons";
import { NavBar } from "@/ui/organisms/NavBar";
import { RiskNote } from "@/ui/molecules/RiskNote";
import { HaltBanner } from "./HaltBanner";
import { StatusPill } from "./StatusPill";
import { IconButton } from "@/ui/atoms/IconButton";


export function AutopilotList({ autopilots }: { autopilots: Autopilot[] }) {
  const router = useRouter();
  const tot = totals(autopilots);
  const [now] = useState(() => Date.now());
  // What the shown total did over the past week, counted as on each Autopilot's page.
  const shown = autopilots.filter((a) => a.mandate.mode === (tot.hasLive ? "live" : "demo"));
  const week = shown.reduce((sum, a) => {
    const end = a.status === "stopped" && a.stoppedAt ? Date.parse(a.stoppedAt) : now;
    return sum + changeSince(a.trades, netResult(a), end - 7 * 86_400_000);
  }, 0);
  const total = tot.hasLive ? tot.live : tot.demo;
  const waiting = autopilots.filter((a) => a.request);

  return (
    <>
      <NavBar
        title={copy.tabs.autopilot}
        left={
          <IconButton label="Control center" onClick={() => router.push("/autopilot/control")}>
            <IconShield size={22} />
          </IconButton>
        }
        right={
          <IconButton label={copy.autopilot.add} onClick={() => router.push("/setup")}>
            <IconPlus size={22} />
          </IconButton>
        }
      />

      {/* Same header as an Autopilot's own page: what it is, the number, then what moved it lately.
          Every Autopilot counts, stopped ones too. Practice money is never added to real money: the label
          says which money this is, and a practice Autopilot's own card shows its result. */}
      <ResultHeader
        className="px-5 pt-3"
        label={tot.hasLive && tot.hasDemo ? "Real money, result after fees" : tot.hasLive ? "Total result after fees" : "Practice result after fees"}
        value={total}
        sub={<Change value={week} period="past week" />}
      />

      <div className="px-4 pt-4 empty:hidden">
        <HaltBanner />
      </div>

      {waiting.length > 0 && (
        <section className="px-4 pt-5">
          {waiting.map((a) => (
            <ApprovalBanner
              key={a.id}
              href={`/autopilot/${a.id}`}
              avatar={<AutopilotAvatar avatar={a.identity.avatar} size={36} />}
              title={`${a.identity.name} needs your approval`}
              sub={`${a.request!.side === "buy" ? "Buy" : "Sell"} ${symbolOf(a.request!.instrument)} with ${formatMoney(a.request!.why.atRisk)} at risk`}
            />
          ))}
        </section>
      )}

      {/* No heading over the cards, one or many: the screen is the list. */}
      <ul className="space-y-2.5 px-4 pt-5">
        {autopilots.map((a) => <Card key={a.id} a={a} />)}
      </ul>
      <RiskNote className="px-5 pb-6 pt-6" />
    </>
  );
}

function Card({ a }: { a: Autopilot }) {
  const net = netResult(a);
  const wr = winRate(a.trades);
  const closed = a.trades.filter((t) => t.closedAt).length;
  const [now] = useState(() => Date.now());
  // Whole days run, so with the days left to earn more freedom it adds up to 30.
  const days = Math.max(1, Math.floor(((a.stoppedAt ? Date.parse(a.stoppedAt) : now) - Date.parse(a.createdAt)) / 86_400_000));
  const info = ["cantAct", "rejected", "partialFill", "marketClosed", "modelUpdate"].includes(a.incident?.kind ?? "");
  return (
    <li>
      <AutopilotCard
        href={`/autopilot/${a.id}`}
        avatar={<AutopilotAvatar avatar={a.identity.avatar} size={44} />}
        name={a.identity.name}
        status={<StatusPill status={a.status} mode={a.mandate.mode} />}
        net={net}
        percent={(net / a.mandate.budget) * 100}
        facts={closed === 0 ? [] : [["Trades", closed], ["Won", `${Math.round((wr ?? 0) * 100)}%`], ["Running", `${days} ${days === 1 ? "day" : "days"}`]]}
        curve={resultCurve(a.trades)}
        note={a.statusNote || a.incident ? { tone: info ? "info" : "warn", text: cardNote(a) } : undefined}
      />
    </li>
  );
}

function cardNote(a: Autopilot): string {
  switch (a.incident?.kind) {
    case "margin":
      return `Margin got low. It closed a trade to protect the account. Read what happened.`;
    case "cantAct":
      return `No trade for ${a.incident.days} days: nothing fit your limits.`;
    case "rejected":
      return "An order didn't go through. Nothing was lost.";
    case "marketClosed":
      return `Stopping: its open trade closes when the market opens, ${a.incident.opensAt}.`;
    case "partialFill":
      return "A trade was only partly filled. It didn't chase the rest.";
    case "offline":
      return `Can't reach the market since ${a.incident.since}. Stops still work.`;
    case "modelUpdate":
      return `Updated to version ${a.incident.to}. Your rules didn't change. See what did.`;
    default:
      return "Paused itself after losses. Review before resuming.";
  }
}
