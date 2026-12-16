"use client";
import { useEffect, type ReactNode } from "react";
import { initialState } from "@/sim/presets";
import { useApp } from "@/sim/store";
import type { AppState, PresetName } from "@/sim/types";

/** Storybook only: the Autopilot's parts fed by the same scenarios the prototype runs. */
export const NOW = new Date().toISOString();
export const atlas = (p: PresetName = "one") => initialState(p, NOW).autopilots[0];

/** Loads a scenario into the store, then renders. For parts that read the store themselves (the halt, notes, go-live). */
export function WithPreset({ preset, children }: { preset: PresetName; children: (s: AppState) => ReactNode }) {
  const { dispatch, state, ready } = useApp();
  // After the store has restored itself, or the restore would overwrite the scenario.
  useEffect(() => {
    if (ready) dispatch({ type: "loadPreset", preset, now: NOW });
  }, [dispatch, ready, preset]);
  return ready ? <>{children(state)}</> : null;
}
