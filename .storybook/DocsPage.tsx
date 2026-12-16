import { Controls, Description, Primary, Stories, Subtitle, Title, useOf } from "@storybook/addon-docs/blocks";
import usage from "../src/ui/usage.json";

type Part = { level: string; file: string; builtFrom: string[]; usedBy: string[]; screens: string[]; page: string | null; doc: string | null };
type Rules = { do?: string[]; dont?: string[] };
const PARTS = usage.parts as unknown as Record<string, Part>;

const LEVEL: Record<string, string> = { atoms: "Atom", molecules: "Molecule", organisms: "Organism", templates: "Template" };

/** Every component page: what it is, where it lives, what it's made of, where it's used, the rules, then the stories. */
export function DocsPage() {
  const meta = useOf("meta", ["meta"]);
  const params = (meta.preparedMeta.parameters ?? {}) as { parts?: string[]; rules?: Rules };
  const names = (params.parts ?? []).filter((n) => PARTS[n]);
  return (
    <>
      <Title />
      <Subtitle />
      {names[0] && PARTS[names[0]].doc ? <Summary text={PARTS[names[0]].doc!} /> : <Description of="meta" />}
      {names.length > 0 && <PartFacts names={names} />}
      {params.rules && <RulesBlock rules={params.rules} />}
      <Primary />
      <Controls />
      <Stories title="Variants and states" />
    </>
  );
}

/** The part's doc comment as written in the code: the first paragraph as the summary, the aligned option list under it. */
function Summary({ text }: { text: string }) {
  const [lead, ...rest] = text.split(/\n\s*\n/);
  return (
    <div className="ds-summary sb-unstyled">
      <p>{lead.replace(/\s*\n\s*/g, " ")}</p>
      {rest.length > 0 && <pre>{rest.join("\n\n")}</pre>}
    </div>
  );
}

function link(n: string) {
  const id = PARTS[n]?.page;
  return id ? (
    <a key={n} className="ds-chip ds-chip-link" href={`../?path=/docs/${id}`} target="_top">{n}</a>
  ) : (
    <span key={n} className="ds-chip">{n}</span>
  );
}

function PartFacts({ names }: { names: string[] }) {
  const union = (k: "builtFrom" | "usedBy" | "screens") =>
    [...new Set(names.flatMap((n) => PARTS[n][k]))].filter((x) => !names.includes(x));
  const first = PARTS[names[0]];
  const screens = union("screens");
  return (
    <div className="ds-facts sb-unstyled">
      <dl>
        <dt>Level</dt>
        <dd>{LEVEL[first.level]} · <code>{first.file}</code></dd>
        <dt>Built from</dt>
        <dd>{union("builtFrom").length ? union("builtFrom").map(link) : <span className="ds-none">Tokens only</span>}</dd>
        <dt>Used by</dt>
        <dd>{union("usedBy").length ? union("usedBy").map(link) : <span className="ds-none">No other part</span>}</dd>
        <dt>On screens</dt>
        <dd>{screens.length ? screens.map((s) => <span key={s} className="ds-chip ds-chip-screen">{s}</span>) : <span className="ds-none">None</span>}</dd>
      </dl>
      <p className="ds-source">Read from the code by <code>scripts/ds-usage.mjs</code>; it can’t drift from what the screens import.</p>
    </div>
  );
}

function RulesBlock({ rules }: { rules: Rules }) {
  return (
    <div className="ds-rules sb-unstyled">
      {rules.do && (
        <div className="ds-do">
          <h4>Do</h4>
          <ul>{rules.do.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      )}
      {rules.dont && (
        <div className="ds-dont">
          <h4>Don’t</h4>
          <ul>{rules.dont.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
