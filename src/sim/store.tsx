"use client";

import { createContext, useContext, useEffect, useReducer, useRef, type Dispatch, type ReactNode } from "react";
import { initialState } from "./presets";
import { reducer } from "./reducer";
import type { Action, AppState, PresetName } from "./types";

const KEY = "ap-autopilot:v2";
/** A link with ?scenario=… runs that scenario in this tab only (sessionStorage), so the review board
 *  can show "empty", "one" and "several" side by side without them overwriting each other. */
const SCENARIO_KEY = "ap-autopilot:scenario";
const SCENARIOS: PresetName[] = ["fresh", "one", "calm", "several", "stuck", "rejected", "margin", "closed", "partial", "offline", "away", "halted", "update", "quick", "unverified"];

type Root = { app: AppState; ready: boolean };
type RootAction = Action | { type: "restored"; state: AppState | null };

function rootReducer(root: Root, action: RootAction): Root {
  if (action.type === "restored") return { app: action.state ?? root.app, ready: true };
  return { ...root, app: reducer(root.app, action) };
}

type Ctx = { state: AppState; dispatch: Dispatch<Action>; ready: boolean };
const AppContext = createContext<Ctx | null>(null);

/** Where this tab (or board frame) keeps its state. Frames on one page share sessionStorage,
 *  so each scenario run is keyed by window.name, which survives navigation inside the frame. */
function slot(): { store: Storage; key: string } {
  const asked = new URLSearchParams(location.search).get("scenario") as PresetName | null;
  if (asked && SCENARIOS.includes(asked)) {
    window.name = `ap-scn-${asked}-${Math.random().toString(36).slice(2, 8)}`;
    const key = `${SCENARIO_KEY}:${window.name}`;
    sessionStorage.setItem(key, JSON.stringify(initialState(asked, new Date().toISOString())));
    return { store: sessionStorage, key };
  }
  if (window.name.startsWith("ap-scn-")) {
    const key = `${SCENARIO_KEY}:${window.name}`;
    if (sessionStorage.getItem(key)) return { store: sessionStorage, key };
  }
  return { store: localStorage, key: KEY };
}

function readSaved({ store, key }: { store: Storage; key: string }): AppState | null {
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    store.removeItem(key);
    return null;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [root, dispatch] = useReducer(rootReducer, undefined, () => ({ app: initialState("fresh"), ready: false }));

  // Restore once on the client, so a reload never throws the reviewer back to the start.
  const where = useRef<{ store: Storage; key: string } | null>(null);
  useEffect(() => {
    where.current = slot();
    dispatch({ type: "restored", state: readSaved(where.current) });
  }, []);

  useEffect(() => {
    if (root.ready && where.current) where.current.store.setItem(where.current.key, JSON.stringify(root.app));
  }, [root]);

  return <AppContext.Provider value={{ state: root.app, dispatch, ready: root.ready }}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

export function nowIso(): string {
  return new Date().toISOString();
}
