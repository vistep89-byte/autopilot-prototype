/** "Its name and look": how an Autopilot looks. `explain` and `notify` keep their defaults; they are not set in that sheet. */

export const CHARACTERS = ["Hexagon", "Upright", "Circle", "Squircle", "Bloom", "Arch"] as const;
/* Each keeps the white eyes at 3:1 or more (WCAG non-text contrast). In hue order, as the picker shows them. */
export const COLORS = [
  { name: "Crimson", hex: "#D9003B" },
  { name: "Coral", hex: "#E0482A" },
  { name: "Amber", hex: "#C27400" },
  { name: "Emerald", hex: "#14855F" },
  { name: "Teal", hex: "#0B7F8C" },
  { name: "Cobalt", hex: "#3D5AFE" },
  { name: "Violet", hex: "#7C4DDB" },
  { name: "Graphite", hex: "#3A3A3C" },
] as const;
export const NAME_SUGGESTIONS = ["Atlas", "Nova", "Vega", "Orion", "Juno"] as const;
export const NAME_MAX = 16;

export type Explain = "brief" | "detailed";
export type Notify = "all" | "trades" | "important";

export type Avatar = { character: number; color: number };

export type Identity = {
  name: string;
  avatar: Avatar;
  explain: Explain;
  notify: Notify;
};

export function defaultIdentity(existing: number): Identity {
  return {
    name: NAME_SUGGESTIONS[existing % NAME_SUGGESTIONS.length],
    avatar: { character: existing % CHARACTERS.length, color: (existing * 3) % COLORS.length }, // colours spread round the wheel
    explain: "detailed",
    notify: "trades",
  };
}

export function validateName(name: string, taken: string[]): string | null {
  const n = name.trim();
  if (!n) return "Give it a name, so you can tell your Autopilots apart.";
  if (n.length > NAME_MAX) return `Keep it to ${NAME_MAX} characters.`;
  if (taken.some((t) => t.toLowerCase() === n.toLowerCase())) return `You already have an Autopilot called ${n}.`;
  return null;
}
