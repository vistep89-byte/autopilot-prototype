#!/usr/bin/env node
/**
 * Where each design-system part is used, read from the code, never written by hand.
 *
 * For every component exported from src/ui/<level>/, and the Autopilot's own organisms in
 * src/features/autopilot, it records:
 *   builtFrom  the library parts it is made of
 *   usedBy     the library parts made from it
 *   screens    the app screens it appears on, directly or inside another part
 * and for every screen, the library parts it is built from.
 *
 * Writes src/ui/usage.json, which Storybook's "Used in" block and the canvas read.
 *   node scripts/ds-usage.mjs          write it
 *   node scripts/ds-usage.mjs --check  fail if it is out of date (npm run check)
 */
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, dirname, resolve } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const OUT = join(SRC, "ui/usage.json");
const LEVELS = ["atoms", "molecules", "organisms", "templates"];

/** The screens of the prototype: what a route renders, named as on the canvas. */
const SCREENS = {
  "features/home/TradingHome.tsx": "Trading home",
  "features/autopilot/IntroLanding.tsx": "Autopilot intro",
  "features/autopilot/AutopilotIntro.tsx": "Autopilot intro",
  "features/autopilot/AutopilotList.tsx": "Autopilot list",
  "features/autopilot/AutopilotPage.tsx": "Autopilot page",
  "features/autopilot/ControlCenter.tsx": "Control center",
  "features/setup/SetupFlow.tsx": "Setup",
  "app/(tabs)/profile/page.tsx": "My Profile",
  "features/notifications/LockScreen.tsx": "Notifications",
  "app/layout.tsx": "Every screen",
  "app/(tabs)/layout.tsx": "Every tab screen",
};

const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.tsx?$/.test(f) && !/\.(stories|test)\./.test(f) && !/^fixtures\./.test(f)) files.push(p);
  }
})(SRC);

const rel = (p) => relative(SRC, p);
function resolveImport(from, spec) {
  let base;
  if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  for (const ext of [".tsx", ".ts", "/index.tsx", "/index.ts"]) if (existsSync(base + ext)) return base + ext;
  return null;
}

// 1. Library components: PascalCase functions exported from src/ui/<level>/.
const parts = {}; // name -> { level, file }
for (const f of files) {
  const m = rel(f).match(/^ui\/(atoms|molecules|organisms|templates)\//);
  if (!m) continue;
  const text = readFileSync(f, "utf8");
  for (const [, name] of text.matchAll(/export function ([A-Z]\w*)/g)) parts[name] = { level: m[1], file: rel(f) };
}
// 1b. The Autopilot's own organisms: the cards and sheets in src/features/autopilot that screens are made of.
for (const f of files) {
  if (!/^features\/autopilot\//.test(rel(f)) || SCREENS[rel(f)]) continue;
  const text = readFileSync(f, "utf8");
  for (const [, name] of text.matchAll(/export function ([A-Z]\w*)/g)) parts[name] = { level: "organisms", file: rel(f), product: true };
}

// 2. What each file uses: names it imports from a library file and actually renders or calls.
const uses = {}; // file -> Set(part)
const imports = {}; // file -> Set(file)
for (const f of files) {
  const text = readFileSync(f, "utf8");
  uses[rel(f)] = new Set();
  imports[rel(f)] = new Set();
  for (const [, names, spec] of text.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"([^"]+)"/g)) {
    const target = resolveImport(f, spec);
    if (!target) continue;
    imports[rel(f)].add(rel(target));
    for (const raw of names.split(",")) {
      const [orig, alias] = raw.replace(/^\s*type\s+/, "").trim().split(/\s+as\s+/);
      const local = alias ?? orig;
      if (!parts[orig] || parts[orig].file !== rel(target)) continue;
      if (new RegExp(`[<{(\\s]${local}[\\s>/(.,}]`).test(text.replace(/^import.*$/gm, ""))) uses[rel(f)].add(orig);
    }
  }
  // Parts used inside their own file (Panel's helpers, List's rows).
  if (rel(f).startsWith("ui/") || parts[Object.keys(parts).find((n) => parts[n].file === rel(f))]?.product) {
    const own = Object.entries(parts).filter(([, p]) => p.file === rel(f)).map(([n]) => n);
    for (const n of own) for (const o of own) if (n !== o && new RegExp(`<${o}[\\s>/]`).test(text)) uses[rel(f)].add(o);
  }
}

// 3. Each screen's parts, through the feature files it imports (RequestCard, steps…), not through other screens.
const screenFiles = Object.keys(SCREENS).filter((s) => uses[s]);
function reach(file, seen = new Set()) {
  if (seen.has(file)) return seen;
  seen.add(file);
  for (const t of imports[file] ?? []) if (t.startsWith("features/") && !SCREENS[t]) reach(t, seen);
  return seen;
}
const screens = {}; // screen name -> Set(part)
for (const s of screenFiles) {
  const name = SCREENS[s];
  screens[name] ??= new Set();
  for (const f of reach(s)) for (const p of uses[f]) screens[name].add(p);
}
// …and the parts those parts are made of.
const builtFrom = {};
for (const [name, p] of Object.entries(parts)) {
  const inFile = [...(uses[p.file] ?? [])].filter((o) => o !== name);
  // A part's own file may hold several parts; count only what this one's body renders.
  const text = readFileSync(join(SRC, p.file), "utf8");
  const start = text.indexOf(`export function ${name}`);
  const next = text.slice(start + 10).search(/\nexport function |\nfunction [A-Z]/);
  const body = text.slice(start, next < 0 ? undefined : start + 10 + next);
  builtFrom[name] = inFile.filter((o) => new RegExp(`(<${o}[\\s>/])|(\\b${o}\\()`).test(body)).sort();
  // Atoms that style a native control take their type from textStyle(): that is Text too.
  if (name !== "Text" && /\btextStyle\(/.test(body) && !builtFrom[name].includes("Text")) builtFrom[name] = [...builtFrom[name], "Text"].sort();
}
function closure(name, seen = new Set()) {
  for (const o of builtFrom[name] ?? []) if (!seen.has(o)) { seen.add(o); closure(o, seen); }
  return seen;
}
for (const set of Object.values(screens)) for (const p of [...set]) for (const o of closure(p)) set.add(o);

// A part is documented when a Storybook page names it in parameters.parts; that page is its home.
const pages = {}; // part -> Storybook title
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.stories\.tsx$/.test(f)) {
      const t = readFileSync(p, "utf8");
      const title = t.match(/title:\s*"([^"]+)"/)?.[1];
      const list = t.match(/parts:\s*\[([^\]]*)\]/)?.[1];
      if (title && list) for (const n of list.split(",").map((x) => x.trim().replace(/["']/g, "")).filter(Boolean)) pages[n] ??= title;
    }
  }
})(SRC);
const docsId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "--docs";

/** The doc comment right above a part's function, without the comment marks. */
function docOf(name) {
  const text = readFileSync(join(SRC, parts[name].file), "utf8");
  const before = text.slice(0, text.indexOf(`export function ${name}`)).trimEnd();
  if (!before.endsWith("*/")) return null;
  const body = before.slice(before.lastIndexOf("/**") + 3, -2);
  return body.split("\n").map((l) => l.replace(/^\s*\* ?/, "").trimEnd()).join("\n").trim();
}

const order = (a, b) => LEVELS.indexOf(parts[a].level) - LEVELS.indexOf(parts[b].level) || a.localeCompare(b);
const out = {
  note: "Generated by scripts/ds-usage.mjs from the imports in src. Do not edit.",
  parts: Object.fromEntries(
    Object.keys(parts)
      .sort(order)
      .map((n) => [
        n,
        {
          level: parts[n].level,
          ...(parts[n].product ? { group: "Autopilot" } : {}),
          file: `src/${parts[n].file}`,
          builtFrom: builtFrom[n],
          usedBy: Object.keys(parts).filter((o) => builtFrom[o].includes(n)).sort(order),
          screens: Object.keys(screens).filter((s) => screens[s].has(n)).sort(),
          page: pages[n] ? docsId(pages[n]) : null,
          doc: docOf(n),
        },
      ]),
  ),
  screens: Object.fromEntries(Object.keys(screens).sort().map((s) => [s, [...screens[s]].sort(order)])),
};
const names = Object.keys(parts);
out.coverage = {
  parts: names.length,
  onScreens: names.filter((n) => out.parts[n].screens.length).length,
  documented: names.filter((n) => out.parts[n].page).length,
  byLevel: Object.fromEntries(LEVELS.map((l) => [l, names.filter((n) => parts[n].level === l).length])),
};

const json = JSON.stringify(out, null, 2) + "\n";
if (process.argv.includes("--check")) {
  const old = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (old !== json) {
    console.error("src/ui/usage.json is out of date: run node scripts/ds-usage.mjs");
    process.exit(1);
  }
  console.log("usage.json is up to date.");
} else {
  writeFileSync(OUT, json);
  const c = out.coverage;
  console.log(`${c.parts} parts (${LEVELS.map((l) => `${c.byLevel[l]} ${l}`).join(", ")}); ${c.onScreens} on screens; ${c.documented} with a Storybook page.`);
  const unused = names.filter((n) => !out.parts[n].screens.length);
  if (unused.length) console.log("Not on any screen:", unused.join(", "));
  const undocumented = names.filter((n) => !out.parts[n].page);
  if (undocumented.length) console.log("No Storybook page:", undocumented.join(", "));
}
