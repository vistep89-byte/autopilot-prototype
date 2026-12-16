/**
 * What the broker's app already knows from sign-up: the Appropriateness Test and the
 * Economic Profile. Autopilot setup pre-fills from it instead of asking again.
 */
export type ClientProfile = {
  name: string;
  /** "What are you hoping to achieve through trading?" */
  tradingGoal: "hedging" | "speculative" | "preserving";
  /** "Do you have experience relevant to leveraged derivative products?" */
  experience: "none" | "some" | "extensive";
  walletBalance: number;
  /** Identity documents checked (KYC). */
  verified: boolean;
  /** MiFID II Appropriateness Test passed for CFDs. */
  appropriate: boolean;
  /** W-8BEN signed: needed before trading US stocks (the broker's site (/eu)). */
  w8ben: boolean;
};

export type ProfileCheck = "verified" | "appropriate" | "w8ben";

/** What must be true before an Autopilot trades real money with these markets. */
export function missingForLive(p: ClientProfile, instruments: string[], isStock: (id: string) => boolean): ProfileCheck[] {
  const out: ProfileCheck[] = [];
  if (!p.verified) out.push("verified");
  if (!p.appropriate) out.push("appropriate");
  if (!p.w8ben && instruments.some(isStock)) out.push("w8ben");
  return out;
}

export const MOCK_PROFILE: ClientProfile = {
  name: "Alex Morgan",
  tradingGoal: "speculative",
  experience: "some",
  walletBalance: 2450,
  verified: true,
  appropriate: true,
  w8ben: false,
};

export type Goal = "steady" | "opportunities" | "hedge" | "preserve";
export type Autonomy = "suggest" | "ask" | "mandate";

export function prefillGoal(p: ClientProfile): Goal {
  switch (p.tradingGoal) {
    case "hedging":
      return "hedge";
    case "preserving":
      return "preserve";
    default:
      return "opportunities";
  }
}

/** A goal leveraged CFDs can't honestly serve. Returns the reason, or null. */
export function goalConflict(goal: Goal): string | null {
  return goal === "preserve"
    ? "Leveraged CFDs can lose money quickly, so Autopilot can't protect capital the way a savings product does."
    : null;
}

export function defaultAutonomy(p: ClientProfile): Autonomy {
  return p.experience === "none" ? "suggest" : "ask";
}
