#!/usr/bin/env node
/**
 * Design-system check. The library in src/ui is layered as in Atomic Design:
 *   atoms      (src/ui/atoms)      Text, Money, Button, Tag, Toggle, icons… the only place that sets type
 *   molecules  (src/ui/molecules)  rows, stats, notices, pickers: atoms put together
 *   organisms  (src/ui/organisms)  NavBar, Sheet, the chart, the Autopilot card
 *   templates  (src/ui/templates)  the frames screens sit in
 * Screens (src/features, src/app) only put these together. They may not style their own panels, buttons,
 * headers, radii or colours, and nothing above the atoms sets a type size, weight, line height or tracking:
 * that comes from <Text>, <Money> or textStyle(), so changing a text style in one place changes every screen.
 *
 * A line that has a real reason to differ carries `ds-allow: <reason>` on it or on the line above.
 * A file that draws something outside the app (iOS's own lock screen) carries `ds-allow-file: <reason>` at the top.
 * Every allowed exception is listed, so the list stays short and visible.
 *
 *   node scripts/check-ds.mjs          fail on any violation
 *   node scripts/check-ds.mjs --list   also print the allowed exceptions
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SCREENS = ["src/features", "src/app"].map((d) => join(ROOT, d));
const LIBRARY = ["src/ui/molecules", "src/ui/organisms", "src/ui/templates"].map((d) => join(ROOT, d));

const RULES = [
  { id: "radius", why: "Use rounded-card, rounded-tile or rounded-full (tokens), or a Panel.", re: /\brounded-(?:sm|md|lg|xl|2xl|3xl|\[[^\]]+\])(?![-\w])/ },
  { id: "tint", why: "Tinted boxes come from <Panel tone> or <Notice>.", re: /\bbg-(?:warn|gain)-tint\b/ },
  { id: "card-shadow", why: "Card borders and shadows come from <Panel tone>.", re: /shadow-\[0_0_0_1(?:\.5)?px/ },
  { id: "pill", why: "Pill buttons are <Button size> or <Chip>.", re: /<button\b[^>]*\brounded-full\b[^>]*\bh-(?:8|9|10|11|12|14)\b|<button\b[^>]*\bh-(?:8|9|10|11|12|14)\b[^>]*\brounded-full\b/ },
  { id: "text-link", why: "Blue text actions are <TextButton>.", re: /<button\b[^>]*\btext-link\b/ },
  { id: "section-header", why: "Small capitals above a group are <SectionHeader>.", re: /uppercase tracking-\[0\.08em\]/ },
  { id: "hex", why: "Colours come from tokens in globals.css.", re: /(?:bg|text|ring|border|fill|stroke|from|to)-\[#[0-9a-fA-F]{3,8}\]/ },
  { id: "font-px", why: "Type sizes are the eight tokens (micro … display).", re: /\btext-\[\d+px\]/ },
  { id: "warn-panel", why: "A warning is <Notice tone=\"warn\"> (title, text, action), not a Panel of its own.", re: /<Panel\b[^>]*\btone="warn"/ },
  { id: "list", why: "Rows of label and value are a <ListGroup> of InfoRow, NavRow, ToggleRow, ChoiceRow, TextRow or TradeRow, not hand-made hairlines or a <dl> grid.", re: /\bdivide-y\b|<dl\b|as="dl"/ },
  { id: "message", why: "An icon and a line of info, warning or error is <Hint> (no background) or <Notice> (on a tint).", re: /<Icon(?:Info|Risk)\b/ },
  { id: "type", library: true, why: "Type comes from <Text>, <Money> or textStyle(): no size, weight, line height or tracking classes above the atoms.", re: /(?:className=|`)[^`]*?(?<![\w-])(?:text-(?:micro|caption|body|body-lg|headline|figure|title|hero|display)|tabular|voice|font-(?:light|normal|medium|semibold|bold)|leading-(?:snug|tight|normal|relaxed|none|\d+|\[[^\]]+\])|tracking-[\w[\].-]+|uppercase)(?![\w-])/ },
];

const files = [];
function walk(d, library) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p, library);
    else if (/\.tsx?$/.test(f) && !/\.stories\./.test(f)) files.push({ path: p, library });
  }
}
SCREENS.forEach((d) => walk(d, false));
LIBRARY.forEach((d) => walk(d, true));

const errors = [];
const allowed = [];
for (const { path: file, library } of files) {
  const text = readFileSync(file, "utf8");
  const whole = /ds-allow-file:\s*(.+?)(?:\s*\*\/|$)/m.exec(text);
  if (whole) {
    allowed.push(`${relative(ROOT, file)}  [whole file] ${whole[1].trim()}`);
    continue;
  }
  const lines = text.split("\n");
  // Every sheet ends through <SheetActions> in its footer: one action, the way out under it.
  if (!library) {
    for (const m of text.matchAll(/<Sheet\b(?!Actions)/g)) {
      const end = text.indexOf("</Sheet>", m.index);
      const body = text.slice(m.index, end < 0 ? undefined : end);
      if (!/footer=\{\s*(?:\(?\s*)?<SheetActions\b/.test(body)) {
        const at = text.slice(0, m.index).split("\n").length;
        errors.push(`${relative(ROOT, file)}:${at}  [sheet] A sheet ends with footer={<SheetActions …/>}: one full-width action, the way out under it.\n    ${lines[at - 1].trim().slice(0, 140)}`);
      }
    }
  }
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (library && !rule.library) continue;
      if (!rule.re.test(line)) continue;
      const allow = /data-ds-allow="([^"]+)"/.exec(line) ?? /ds-allow:\s*(.+?)(?:\s*\*\/|\s*\}|$)/.exec(line) ?? /ds-allow:\s*(.+?)(?:\s*\*\/|\s*\}|$)/.exec(lines[i - 1] ?? "");
      const where = `${relative(ROOT, file)}:${i + 1}`;
      if (allow) allowed.push(`${where}  [${rule.id}] ${allow[1].trim()}`);
      else errors.push(`${where}  [${rule.id}] ${rule.why}\n    ${line.trim().slice(0, 140)}`);
    }
  });
}

if (process.argv.includes("--list") || errors.length) {
  console.log(`Allowed exceptions (${allowed.length}):`);
  for (const a of allowed) console.log("  " + a);
}
if (errors.length) {
  console.error(`\nDesign-system check: ${errors.length} problem(s)\n`);
  for (const e of errors) console.error("  " + e);
  process.exit(1);
}
console.log(`Design-system check: ${files.length} files, ${RULES.length + 1} rules, 0 problems, ${allowed.length} allowed exceptions.`);
