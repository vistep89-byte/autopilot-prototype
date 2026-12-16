import type { OwnRules } from "./ownRules";

/**
 * Notes on single trades: the third way to tune an Autopilot, after the numbers and the client's own words.
 * A note never changes how it trades by itself. It stays with the trade, and when it points at something a rule
 * could fix, Autopilot drafts that rule for the client to add or leave. It only ever drafts stricter rules,
 * so an added one applies now. The model doesn't retrain on notes: what changes is a rule the client can see and remove.
 * In the product a language model reads the note; the prototype uses fixed patterns so every review shows the same result.
 */
export type Reaction = "good" | "early" | "big" | "skip";

export const REACTIONS: { id: Reaction; label: string }[] = [
  { id: "good", label: "Good call" },
  { id: "early", label: "Closed too early" },
  { id: "big", label: "Too big" },
  { id: "skip", label: "Shouldn't have traded" },
];

/** The part of the own rules a note may tighten directly. Anything else becomes a rule in words. */
export type RulePatch = Partial<Pick<OwnRules, "minReward" | "hold" | "weekends">>;

export type Suggestion = { text: string; patch?: RulePatch };

export type TradeNote = {
  id: string;
  at: string;
  reaction?: Reaction;
  text?: string;
  /** What Autopilot understood, in its own voice. */
  reply: string;
  suggestion?: Suggestion;
  /** The client's answer to the suggestion. */
  outcome?: "added" | "note";
};

/** A rule that came from a note: shown with the trade it came from, and removable like any own rule. */
export type FeedbackRule = { id: string; text: string; from: string; tradeId?: string; symbol?: string; at: string };

const REGION: [RegExp, string][] = [
  [/\b(uk|british|boe|bank of england)\b/i, "UK"],
  [/\b(us|american|fed|jobs|payrolls|cpi)\b/i, "US"],
  [/\b(ecb|eurozone|german)\b/i, "eurozone"],
  [/\b(japan|boj)\b/i, "Japanese"],
];

const label = (r: Reaction) => REACTIONS.find((x) => x.id === r)!.label;

/** What a note says to Autopilot, and the rule it would make of it, if any. */
export function readNote(input: { reaction?: Reaction; text?: string }, ctx: { symbol: string; own: OwnRules }): { reply: string; suggestion?: Suggestion } {
  const text = input.text?.trim() ?? "";
  const r = input.reaction;

  if (text) {
    if (/\b(news|data|report|numbers|figures|announcement|rate decision)\b/i.test(text)) {
      const region = REGION.find(([re]) => re.test(text))?.[1];
      const what = region ? `${region} data` : "big news";
      return {
        reply: `Understood: after ${what}, ${ctx.symbol} moves too fast to trade. I can wait it out.`,
        suggestion: { text: `No ${ctx.symbol} for 2 hours after ${what}.` },
      };
    }
    if (/\b(too early|too soon|closed early|left money|more room|let it run)\b/i.test(text)) return early(ctx.own);
    if (/\b(too big|too much|smaller|half the size)\b/i.test(text)) return big(ctx.symbol);
    if (/\b(friday|weekend)\b/i.test(text)) {
      return { reply: "Understood: no new positions going into the weekend.", suggestion: { text: "No new trades after 16:00 on Fridays." } };
    }
    if (/\b(too long|held it|overnight)\b/i.test(text) && ctx.own.hold !== "day") {
      return { reply: "Understood: you'd rather not hold trades overnight.", suggestion: { text: "Close every trade by the end of the day.", patch: { hold: "day" } } };
    }
    return { reply: "Noted, with this trade. It doesn't change how I trade unless you turn it into a rule." };
  }

  switch (r) {
    case "good":
      return { reply: "Noted. It goes in this week's summary, with the trade." };
    case "early":
      return early(ctx.own, true);
    case "big":
      return big(ctx.symbol);
    case "skip":
      return { reply: "What should I have seen? Say it in a sentence, and I'll suggest a rule from it." };
    default:
      return { reply: "" };
  }
}

function early(own: OwnRules, single = false) {
  // One early exit can be luck; a rule on one trade would chase noise. The weekly summary looks for the pattern.
  if (single) return { reply: "Noted. One early exit can be luck. If it keeps happening, I'll suggest a rule in your weekly summary." };
  if (own.minReward && own.minReward >= 2) return { reply: "Noted. It already aims for at least twice the risk; I keep this with the trade." };
  return { reply: "Understood: give winners more room.", suggestion: TARGET_RULE };
}

function big(symbol: string) {
  return { reply: `Understood: ${symbol} felt too big for you.`, suggestion: { text: `Risk half the usual amount on ${symbol}.` } };
}

export const TARGET_RULE: Suggestion = { text: "Aim for at least twice the risk before taking profit.", patch: { minReward: 2 } };

/** Adds a suggestion to the own rules: a patch tightens a setting, anything else joins the rules from notes. */
export function withSuggestion(own: OwnRules, s: Suggestion, from: Omit<FeedbackRule, "id" | "text">): OwnRules {
  if (s.patch) return { ...own, ...s.patch };
  const list = own.feedback ?? [];
  return { ...own, feedback: [...list, { id: `fb-${list.length + 1}-${from.at}`, text: s.text, ...from }] };
}

/** The weekly summary's pattern: the same reaction on several trades this week. */
export function weekPattern(notes: TradeNote[], own: OwnRules): { count: number; suggestion: Suggestion } | null {
  const count = notes.filter((n) => n.reaction === "early").length;
  if (count < 3 || (own.minReward && own.minReward >= 2)) return null;
  return { count, suggestion: TARGET_RULE };
}

export const reactionLabel = label;
