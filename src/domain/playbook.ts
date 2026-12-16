import type { PlaybookRule } from "./ownRules";

/**
 * Turns a client's own words into numbered rules they can check (docs/10-setup-v2.md).
 * In the product a language model drafts this; the prototype uses fixed patterns so every review shows the same result.
 * Either way the output is the same contract: rules with the words they came from, a question for anything missing
 * or vague, and a refusal for anything that would remove a stop. What runs is the confirmed list, never the text.
 */
const MARKETS: [RegExp, string, string][] = [
  [/\b(bitcoin|btc)\b/i, "BTCUSD", "Bitcoin"],
  [/\b(ether|ethereum|eth)\b/i, "ETHUSD", "Ethereum"],
  [/\bgold\b/i, "XAUUSD", "Gold"],
  [/\b(eur\s?\/?\s?usd|euro)\b/i, "EURUSD", "EURUSD"],
  [/\b(s&p|us500)\b/i, "US500", "S&P 500"],
  [/\b(dax|de40|germany 40)\b/i, "DE40", "Germany 40"],
];

const pct = (s: string) => `${s.replace(",", ".")}%`;

export type Compiled = { market?: { id: string; name: string }; rules: PlaybookRule[]; unread: string[] };

export function compilePlaybook(text: string): Compiled {
  const rules: PlaybookRule[] = [];
  const used = new Set<string>();
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const take = (s: string) => used.add(s);
  const find = (re: RegExp) => {
    for (const s of sentences) {
      const m = s.match(re);
      if (m) return { s, m };
    }
    return null;
  };

  const mk = MARKETS.map(([re, id, name]) => (re.test(text) ? { id, name } : null)).find(Boolean) ?? undefined;
  const what = mk?.name ?? "the market";

  const drop = find(/(?:drops?|falls?|is down|goes down)\s+(?:by\s+)?(\d+(?:[.,]\d+)?)\s?%(?:\s+(?:in|within)\s+(a day|24 hours|an hour|a week))?/i);
  if (drop) {
    take(drop.s);
    const span = drop.m[2] ? drop.m[2].replace("a day", "24 hours").replace("an hour", "1 hour").replace("a week", "7 days") : "24 hours";
    rules.push({ id: "entry", text: `Buy ${what} when it is ${pct(drop.m[1])} below its high of the last ${span}.`, from: drop.m[0] });
  }

  const calm = find(/\b(calms?(?: down)?|calmer|settles?(?: down)?|steadies|quiet(?:er|s down)?|stops falling)\b/i);
  if (calm) {
    take(calm.s);
    rules.push({
      id: "calm",
      text: "Only once the price has steadied.",
      from: calm.m[0],
      ask: {
        question: `What does “${calm.m[0]}” mean to you?`,
        default: "h4",
        options: [
          { id: "h4", label: "No new low for 4 hours", text: "Only once it hasn't made a new low for 4 hours." },
          { id: "range", label: "Moves half as much", text: "Only once its hourly moves are half their usual size." },
          { id: "close", label: "A day closes higher", text: "Only after a day that closes higher than it opened." },
        ],
      },
    });
  }

  const tp = find(/(?:back up|rises?|recovers?|is up|goes up|bounces?)\s+(?:by\s+)?(\d+(?:[.,]\d+)?)\s?%/i);
  if (tp) {
    take(tp.s);
    rules.push({ id: "target", text: `Sell at ${pct(tp.m[1])} above the buy price.`, from: tp.m[0] });
  }

  const noStop = find(/\b(no stop|without (?:a )?stop|never sell at a loss|hold until it recovers|average down|double (?:the|my) (?:size|position))\b/i);
  const stop = find(/(?:stop(?: loss)?|cut (?:it|the loss)|lose more than|loss of|falls? (?:a further|another))\D{0,20}(\d+(?:[.,]\d+)?)\s?%/i);
  if (noStop) {
    take(noStop.s);
    rules.push({
      id: "nostop",
      text: "Every trade gets a stop.",
      from: noStop.m[0],
      refused: "Holding a loser until it comes back is how most CFD accounts are lost. Autopilot always uses a stop, and never moves it further away.",
    });
  }
  if (stop) {
    take(stop.s);
    rules.push({ id: "stop", text: `Sell if it falls ${pct(stop.m[1])} below the price it bought at.`, from: stop.m[0] });
  } else {
    rules.push({
      id: "stop",
      text: "Sell if it keeps falling.",
      ask: {
        question: "Every trade needs a stop. Where should it sell if the price falls?",
        options: [
          { id: "s3", label: "−3%", text: "Sell if it falls 3% below the price it bought at." },
          { id: "s5", label: "−5%", text: "Sell if it falls 5% below the price it bought at." },
          { id: "ai", label: "Autopilot decides", text: "Autopilot sets the stop for each trade and tells you where." },
        ],
      },
    });
  }

  const days = find(/\b(weekdays?|not (?:at|on|over) (?:the )?weekends?|monday to friday|no weekends?)\b/i);
  if (days) {
    take(days.s);
    rules.push({ id: "days", text: "Only Monday to Friday, and nothing open over the weekend.", from: days.m[0] });
  }
  const london = find(/\blondon\b/i);
  if (london) {
    take(london.s);
    rules.push({ id: "hours", text: "Only during London hours, 09:00–17:30.", from: london.m[0] });
  }
  const buyOnly = find(/\b(only buy|buy only|never (?:sell short|short)|no short(?:ing)?)\b/i);
  if (buyOnly) {
    take(buyOnly.s);
    rules.push({ id: "direction", text: "Only buys. It never sells short.", from: buyOnly.m[0] });
  }
  const once = find(/\b(one (?:trade|position) at a time|only one (?:trade|position))\b/i);
  if (once) {
    take(once.s);
    rules.push({ id: "once", text: "One trade at a time.", from: once.m[0] });
  }

  // A market or a buy word alone doesn't count as unread: it's part of the rules above.
  const unread = sentences.filter((s) => !used.has(s) && !(mk && MARKETS.some(([re]) => re.test(s)) && s.split(/\s+/).length < 5));
  return { market: mk, rules, unread };
}

/** The rule text after the client's answers. */
export function resolvedText(r: PlaybookRule, answers: Record<string, string>): string {
  if (!r.ask) return r.text;
  const pick = answers[r.id] ?? r.ask.default;
  return r.ask.options.find((o) => o.id === pick)?.text ?? r.text;
}

/** Questions without an answer (and without a default) still block "Use these rules". */
export function openQuestions(rules: PlaybookRule[], answers: Record<string, string>): number {
  return rules.filter((r) => r.ask && !r.ask.default && !answers[r.id]).length;
}

/** Ready-made text for the prototype: the designer's own example, as a client would say it. */
export const PLAYBOOK_EXAMPLE =
  "When Bitcoin drops 5% in a day, wait until it calms down, then buy. Sell when it's back up 3%. Weekdays only.";

export const PLAYBOOK_STARTERS = ["Only trade London hours.", "Only buy, never sell short.", "One trade at a time."];
