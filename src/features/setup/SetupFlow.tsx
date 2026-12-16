"use client";
import { Text } from "@/ui/atoms/Text";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { copy } from "@/content/copy";
import { defaultIdentity, validateName, type Identity } from "@/domain/identity";
import { defaultMandate, validateMandate, type Mandate, type MandateField } from "@/domain/mandate";
import { goalConflict } from "@/domain/profile";
import { nowIso, useApp } from "@/sim/store";
import type { Answer } from "@/sim/types";
import { Button } from "@/ui/atoms/Button";
import { HoldButton } from "@/ui/molecules/HoldButton";
import { IconButton } from "@/ui/atoms/IconButton";
import { IconClose } from "@/ui/atoms/icons";
import { NavBar } from "@/ui/organisms/NavBar";
import { FlowScreen } from "@/ui/templates/FlowScreen";
import { PageSheet } from "@/ui/templates/PageSheet";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { StepProgress } from "@/ui/atoms/StepProgress";
import { TextButton } from "@/ui/atoms/TextButton";
import { v2 as v2copy } from "@/content/setupV2";
import { EngageStep, StartStep, liveBlockers } from "./steps";
import {
  AutonomyStepV2,
  CheckExtrasV2,
  OwnRulesRow,
  GoalStepV2,
  MarketsStepV2,
  OwnRulesScreen,
  RiskStepV2,
  confirmPlaybook,
  readBackBlocked,
  v2Issues,
  type WordsMode,
} from "./stepsV2";

/**
 * Ordered by what someone new needs to settle first:
 * practice or real money (it changes what every later euro means) → what it's for → what it trades
 * → how much it can lose → who presses the button → check. Name and looks are a default on the check
 * screen, not a step: they don't change how it trades.
 */
const STEPS = 6;
const START = 0, GOAL = 1, MARKETS = 2, MONEY = 3, AUTONOMY = 4, REVIEW = 5;
/** Choices the client makes on their own: nothing is pre-selected. */
const ANSWERS: Answer[] = ["mode", "goal", "autonomy"];
/** Which part of setup owns each mandate field, so an issue blocks the right "Continue". */
const FIELD_STEP: Partial<Record<MandateField, number>> = { instruments: MARKETS, riskPerTrade: MONEY, floor: MONEY, budget: MONEY };

export function SetupFlow() {
  const router = useRouter();
  const search = useSearchParams();
  const { state, dispatch } = useApp();
  // The part lives in the URL: it survives a reload and gives reviewers direct links (/setup?part=3).
  const step = Math.min(STEPS - 1, Math.max(0, Number(search.get("part") ?? 1) - 1 || 0));
  // Its extra screens open from the check step: page=rules, words, readback.
  // "Your own rules" opens as a sheet over step 6: /setup?part=6&page=rules.
  const page = search.get("page");
  // Rendered only after the store is restored, so a half-finished setup resumes after a reload.
  // A new setup starts with no markets picked: the client chooses (one tap takes the suggested three).
  const [m, setM] = useState<Mandate>(() => state.draft?.mandate ?? { ...defaultMandate(state.profile), instruments: [] });
  const [identity, setId] = useState<Identity>(() => state.draft?.identity ?? defaultIdentity(state.autopilots.length));
  const [ack, setAck] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [words, setWords] = useState(() => state.draft?.mandate.own?.playbook?.text ?? "");
  const [answers, setAnswers] = useState<Record<string, string>>(() => state.draft?.mandate.own?.playbook?.answers ?? {});
  const [wordsMode, setWordsMode] = useState<WordsMode>("idle");
  const [voice, setVoice] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const [answered, setAnswered] = useState<Answer[]>(() => state.draft?.answered ?? []);
  const save = (mandate: Mandate, id: Identity, ans = answered) => dispatch({ type: "saveDraft", draft: { mandate, identity: id, answered: ans } });
  const set = (patch: Partial<Mandate>) => {
    const next = { ...m, ...patch };
    const ans = [...new Set([...answered, ...ANSWERS.filter((k) => k in patch)])];
    setM(next);
    setAnswered(ans);
    save(next, identity, ans);
  };
  const setIdentity = (patch: Partial<Identity>) => {
    const next = { ...identity, ...patch };
    setId(next);
    save(m, next);
  };

  const issues = useMemo(() => [...validateMandate(m, state.wallet), ...v2Issues(m)], [m, state.wallet]);
  const nameIssue = validateName(identity.name, state.autopilots.map((a) => a.identity.name));
  const stepIssues = issues.filter((i) => FIELD_STEP[i.field] === step);
  // Real money needs the account checks (step 1) and, for US stocks, W-8BEN (step 3).
  const blockers = m.mode === "live" ? liveBlockers(state.profile, m.instruments) : [];
  const blocked =
    stepIssues.length > 0 ||
    (step === START && (!answered.includes("mode") || blockers.some((b) => b !== "w8ben"))) ||
    (step === GOAL && !answered.includes("goal")) ||
    (step === AUTONOMY && !answered.includes("autonomy")) ||
    (step === GOAL && !!goalConflict(m.goal) && !ack) ||
    (step === MARKETS && blockers.includes("w8ben"));

  // A step opened from a row on the check page (from=check) returns straight to it: no clicking through the rest.
  const fromCheck = search.get("from") === "check" && step < REVIEW;
  const go = (n: number, back = false) => {
    router.replace(`/setup?part=${n + 1}${back ? "&from=check" : ""}`, { scroll: false });
    scroller.current?.scrollTo({ top: 0 });
  };
  const open = (p: string | null, extra = "") => {
    router.replace(`/setup?part=${REVIEW + 1}${p ? `&page=${p}${extra}` : ""}`, { scroll: false });
    scroller.current?.scrollTo({ top: 0 });
  };
  // One extra screen, "Your own rules". Describing how you trade happens in a card on it that changes in place.
  const pending = wordsMode === "review" ? readBackBlocked(m, words, answers) : 0;
  const wordsState = { mode: wordsMode, setMode: setWordsMode, text: words, setText: setWords, answers, setAnswers, voice, setVoice };

  const engage = () => {
    const id = `ap${state.autopilots.length + 1}`;
    dispatch({ type: "engage", draft: { mandate: m, identity }, at: nowIso() });
    router.replace(`/autopilot/${id}?engaged=1`);
  };

  // ✕ is on every step. Nothing typed yet: just leave. Answers given: they're kept unless deleted.
  const close = () => (state.draft ? setLeaving(true) : router.push("/autopilot"));
  const leave = (keep: boolean) => {
    if (!keep) dispatch({ type: "saveDraft", draft: null });
    router.push("/autopilot");
  };

  const props = { m, set, profile: state.profile, issues, wallet: state.wallet, answered };

  // Your own rules is a task inside step 6, not a step: it opens as an iOS page sheet over the flow, with Done,
  // and none of the flow's own controls (back, ✕, the step bar). The flow's card shows at the top, pushed back.
  if (page === "rules") {
    const close = () => {
      setWordsMode("idle");
      open(null);
    };
    return (
      <PageSheet
        title={v2copy.rules.title}
        scrollRef={scroller}
        done={<TextButton size="nav" onClick={close}>{v2copy.rules.done}</TextButton>}
        footer={
          (wordsMode !== "idle" || (!m.own?.playbook && words.trim().length > 0)) &&
          (wordsMode !== "review" ? (
            <Button arrow disabled={!words.trim()} onClick={() => { setWordsMode("review"); scroller.current?.scrollTo({ top: 0 }); }}>
              {v2copy.words.go}
            </Button>
          ) : (
            <Button
              disabled={pending > 0}
              onClick={() => {
                set(confirmPlaybook(m, words, answers));
                setWordsMode("idle");
                scroller.current?.scrollTo({ top: 0 });
              }}
            >
              {pending > 0 ? v2copy.readBack.answerFirst(pending) : v2copy.readBack.use}
            </Button>
          ))
        }
      >
        <OwnRulesScreen m={m} set={set} words={wordsState} />
      </PageSheet>
    );
  }

  return (
    <>
      <FlowScreen
        scrollRef={scroller}
        nav={
          <NavBar
            title={copy.setup.title}
            onBack={fromCheck ? () => go(REVIEW) : step > 0 ? () => go(step - 1) : undefined}
            right={
              <IconButton label={copy.setup.close} onClick={close}>
                <IconClose size={22} />
              </IconButton>
            }
          />
        }
        progress={<StepProgress total={STEPS} current={step} onJump={(n) => go(n)} />}
        footer={
          fromCheck ? (
            <Button disabled={blocked} onClick={() => go(REVIEW)}>{copy.setup.backToCheck}</Button>
          ) : step < STEPS - 1 ? (
            <Button arrow disabled={blocked} onClick={() => go(step + 1)}>{copy.setup.next}</Button>
          ) : (
            <HoldButton
              label={copy.setup.engage.hold}
              holdingLabel={copy.setup.engage.holding}
              disabled={issues.length > 0 || !!nameIssue || blockers.length > 0}
              onComplete={engage}
            />
          )
        }
      >
        <div key={step} className="animate-[rise-in_280ms_cubic-bezier(.2,.8,.2,1)]">
          {step === START && <StartStep {...props} />}
          {step === GOAL && <GoalStepV2 {...props} ack={ack} setAck={setAck} />}
          {step === MARKETS && <MarketsStepV2 {...props} />}
          {step === MONEY && <RiskStepV2 {...props} />}
          {step === AUTONOMY && <AutonomyStepV2 {...props} />}
          {step === REVIEW && (
            <EngageStep {...props} identity={identity} setIdentity={setIdentity} nameIssue={nameIssue} onGo={(n) => go(n, true)} rulesRow={<OwnRulesRow m={m} onRules={() => open("rules")} />}>
              <CheckExtrasV2 m={m} />
            </EngageStep>
          )}
        </div>
      </FlowScreen>

      <Sheet
        open={leaving}
        onClose={() => setLeaving(false)}
        title={copy.setup.leave.title}
        footer={
          <SheetActions
            main={<Button onClick={() => leave(true)}>{copy.setup.leave.leave}</Button>}
            also={{ label: copy.setup.leave.discard, onClick: () => leave(false) }}
            out={copy.setup.leave.keep}
            onOut={() => setLeaving(false)}
          />
        }
      >
        <Text variant="body" tone="default" leading="snug">{copy.setup.leave.body}</Text>
      </Sheet>
    </>
  );
}
