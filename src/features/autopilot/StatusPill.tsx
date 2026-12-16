"use client";

import { copy } from "@/content/copy";
import { useApp } from "@/sim/store";
import type { Mode } from "@/domain/mandate";
import type { AutopilotStatus } from "@/sim/types";
import { StatusBadge } from "@/ui/molecules/StatusBadge";
import { BRAND } from "@/content/brand";

/** StatusPill — an Autopilot's state in words, on StatusBadge: running, paused, stopped; real money or practice. */
export function StatusPill({ status, mode }: { status: AutopilotStatus; mode: Mode }) {
  const { state: app } = useApp();
  // The broker's pause outranks "running": it trades nothing until the broker lifts it.
  const held = !!app.halt && status === "running";
  const state = held || status === "paused" ? "held" : status === "running" ? "live" : "off";
  return (
    <StatusBadge state={state}>
      {held ? `Paused by ${BRAND}` : copy.autopilot[status]} · {mode === "demo" ? copy.autopilot.practice : copy.autopilot.live}
    </StatusBadge>
  );
}
