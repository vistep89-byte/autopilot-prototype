import usage from "../src/ui/usage.json";

type Part = { level: string; group?: string; page: string | null; screens: string[] };
const PARTS = usage.parts as unknown as Record<string, Part>;
const SCREENS = usage.screens as Record<string, string[]>;
const LEVELS = [
  ["organisms", "Organisms"],
  ["molecules", "Molecules"],
  ["atoms", "Atoms"],
  ["templates", "Templates"],
] as const;

function Chip({ n }: { n: string }) {
  const p = PARTS[n];
  return p?.page ? (
    <a className="ds-chip ds-chip-link" href={`../?path=/docs/${p.page}`} target="_top">{n}</a>
  ) : (
    <span className="ds-chip">{n}</span>
  );
}

/** The numbers on the Read me page, counted from the code. */
export function Coverage() {
  const c = usage.coverage;
  const pct = (n: number) => Math.round((n / c.parts) * 100);
  return (
    <div className="ds-cover sb-unstyled">
      <div><b>{c.parts}</b><span>parts: {c.byLevel.atoms} atoms, {c.byLevel.molecules} molecules, {c.byLevel.organisms} organisms, {c.byLevel.templates} templates</span></div>
      <div><b>{pct(c.onScreens)}%</b><span>used on a screen ({c.onScreens} of {c.parts}); nothing in the library is dead</span></div>
      <div><b>{pct(c.documented)}%</b><span>with a page here ({c.documented} of {c.parts})</span></div>
      <div><b>0</b><span>hand-made text styles, boxes or buttons on screens: <code>check-ds</code> fails the build otherwise</span></div>
    </div>
  );
}

/** Every screen of the prototype and the parts it's made of, read from its imports. */
export function ScreenMap() {
  const screens = Object.keys(SCREENS).filter((s) => !s.startsWith("Every"));
  return (
    <div className="ds-screens sb-unstyled">
      {screens.map((s) => {
        const parts = SCREENS[s];
        return (
          <section key={s}>
            <h3>{s} <span>{parts.length} parts</span></h3>
            <dl>
              {LEVELS.map(([lvl, label]) => {
                const these = parts.filter((n) => PARTS[n]?.level === lvl);
                return these.length ? (
                  <div key={lvl}>
                    <dt>{label}</dt>
                    <dd>{these.map((n) => <Chip key={n} n={n} />)}</dd>
                  </div>
                ) : null;
              })}
            </dl>
          </section>
        );
      })}
      <p className="ds-source">Every tab screen also sits in <Chip n="TabScreen" /> with <Chip n="TabBar" />, and every screen in <Chip n="DeviceFrame" />.</p>
    </div>
  );
}

const LEVEL_ROWS: [string, string, string, string][] = [
  ["Foundations", "src/app/globals.css", "Tokens sampled from the live app. Nine text sizes, three radii, a 4-pt grid, one accent.", "Colour, Type, Shape and space, Icons"],
  ["Atoms", "src/ui/atoms", "The smallest parts. Text is the only place that sets a type style, Money the only place that formats a result.", "Text, Money, Button, Tag, Toggle, Panel, Sparkline"],
  ["Molecules", "src/ui/molecules", "Atoms put together for one job.", "ResultHeader, Stat, Notice, Hint, the list rows, TradeRow"],
  ["Organisms", "src/ui/organisms · src/features/autopilot", "Whole sections of a screen: The broker app’s own, then the Autopilot’s.", "NavBar, Sheet, PnlChart, AutopilotCard · RequestCard, WhySheet, IncidentCard"],
  ["Templates", "src/ui/templates", "The frames a screen sits in.", "TabScreen, FlowScreen, PageSheet, DeviceFrame"],
];

/** The five levels, for the Read me page. */
export function Levels() {
  return (
    <table className="ds-levels sb-unstyled">
      <thead><tr><th>Level</th><th>Where</th><th>What it is</th><th>Examples</th></tr></thead>
      <tbody>
        {LEVEL_ROWS.map(([l, w, what, ex]) => (
          <tr key={l}><td><b>{l}</b></td><td><code>{w}</code></td><td>{what}</td><td>{ex}</td></tr>
        ))}
      </tbody>
    </table>
  );
}
