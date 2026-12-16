"use client";
import { Text } from "@/ui/atoms/Text";

import { createContext, useContext, useState, type ReactNode } from "react";
import usage from "@/ui/usage.json";
import { AmountStepper } from "@/ui/molecules/AmountStepper";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { Button, ButtonStatus } from "@/ui/atoms/Button";
import { Chip } from "@/ui/atoms/Chip";
import { IconButton } from "@/ui/atoms/IconButton";
import * as Icons from "@/ui/atoms/icons";
import { ChoiceRow, InfoRow, ListGroup, NavRow, TextRow, ToggleRow } from "@/ui/molecules/List";
import { TradeRow } from "@/ui/molecules/TradeRow";
import { Money } from "@/ui/atoms/Money";
import { NavBar } from "@/ui/organisms/NavBar";
import { SheetActions } from "@/ui/organisms/Sheet";
import { FlowScreen } from "@/ui/templates/FlowScreen";
import { Notice } from "@/ui/molecules/Notice";
import { Hint } from "@/ui/molecules/Hint";
import { OptionCard } from "@/ui/molecules/OptionCard";
import { PriceLadder } from "@/ui/molecules/PriceLadder";
import { Panel, type PanelTone } from "@/ui/atoms/Panel";
import { Stat, StatGrid } from "@/ui/molecules/Stat";
import { SectionHeader } from "@/ui/molecules/Section";
import { Segmented } from "@/ui/molecules/Segmented";
import { StepProgress } from "@/ui/atoms/StepProgress";
import { Tag } from "@/ui/atoms/Tag";
import { TextButton } from "@/ui/atoms/TextButton";
import { TimelineItem } from "@/ui/molecules/Timeline";
import { Toggle } from "@/ui/atoms/Toggle";
import { BRAND } from "@/content/brand";

/**
 * The design system for the review canvas, in two layouts: phone-sized (the app's own route) and
 * `wide`, a 1200 px library sheet like a Figma library page, with each specimen beside what it is,
 * how to use it and the screens it is on (from usage.json). Specimens are the same in both. It is built from the same
 * components as every screen, so it can't drift from them. Storybook has the same parts with controls.
 */
export type Part = "foundations" | "actions" | "surfaces" | "lists";
export const PARTS: { id: Part; title: string }[] = [
  { id: "foundations", title: "Foundations" },
  { id: "actions", title: "Actions" },
  { id: "surfaces", title: "Surfaces" },
  { id: "lists", title: "Lists and inputs" },
];

const Wide = createContext(false);
type PartName = keyof typeof usage.parts;
const PART_INFO = usage.parts as unknown as Record<string, { level: string; doc: string | null; screens: string[] }>;

/** The first sentence or two of a part's doc comment: what it is, in plain words. */
function summary(name: string) {
  const doc = PART_INFO[name]?.doc ?? "";
  const lead = doc.split("\n\n")[0].replace(/\n/g, " ").replace(/^[\w ,]+?\s+—\s+/, "");
  const two = lead.match(/^.*?[.!?](?:\s+.*?[.!?])?(?=\s|$)/)?.[0] ?? lead;
  return /^[a-z][A-Z]/.test(two) ? two : two.charAt(0).toUpperCase() + two.slice(1);
}

function Block({ title, note, parts = [], children }: { title: string; note?: string; parts?: PartName[]; children: ReactNode }) {
  const wide = useContext(Wide);
  if (!wide) {
    return (
      <section className="mt-7 first:mt-0">
        <SectionHeader>{title}</SectionHeader>
        {children}
        {note && <Text variant="caption" tone="muted" leading="snug" className="mt-2">{note}</Text>}
      </section>
    );
  }
  const screens = [...new Set(parts.flatMap((p) => PART_INFO[p]?.screens ?? []))].sort();
  return (
    <section className="grid grid-cols-[358px_1fr] gap-10 border-t border-hairline py-8 first:border-t-0 first:pt-2">
      <div>{children}</div>
      <div>
        <Text as="h2" variant="headline" tone="strong">{title}</Text>
        {note && <Text variant="body" tone="default" leading="snug" className="mt-2">{note}</Text>}
        {parts.map((p) => (
          <div key={p} className="mt-4">
            <Text variant="body" tone="strong" weight="semibold" className="flex items-center gap-2">
              {p} <Tag>{PART_INFO[p]?.level.replace(/s$/, "")}</Tag>
            </Text>
            {summary(p) && <Text variant="body" tone="default" leading="snug" className="mt-1">{summary(p)}</Text>}
          </div>
        ))}
        {screens.length > 0 && (
          <>
            <Text variant="overline" className="mt-5">On {screens.length} {screens.length === 1 ? "screen" : "screens"}</Text>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {screens.map((x) => <Tag key={x} size="md">{x}</Tag>)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/** [Tailwind name, CSS variable, use] */
const COLORS: [string, string, string][] = [
  ["primary", "--ap-primary", "Action, active, loss"],
  ["primary-tint", "--ap-primary-tint", "Danger background"],
  ["surface-muted", "--ap-surface-muted", "Grey control"],
  ["surface-sunken", "--ap-surface-sunken", "Grouped content"],
  ["surface-pressed", "--ap-surface-pressed", "Pressed"],
  ["surface-control", "--ap-surface-control", "Round buttons"],
  ["gain", "--ap-success", "Gain, Yes"],
  ["gain-tint", "--ap-success-tint", "It worked"],
  ["warn", "--ap-warning", "Margin, paused"],
  ["warn-tint", "--ap-warning-tint", "Read first"],
  ["ink-strong", "--ap-text-strong", "Titles, values"],
  ["ink-muted", "--ap-text-muted", "Secondary text"],
  ["hairline", "--ap-hairline", "Dividers, borders"],
];

function Foundations() {
  return (
    <>
      <Block title="Colour" note={`Sampled from the live ${BRAND} app; greys darkened to pass WCAG AA.`}>
        <ul className="grid grid-cols-3 gap-x-3 gap-y-3">
          {COLORS.map(([c, v, use]) => (
            <li key={c}>
              <span className="block h-11 rounded-tile ring-1 ring-inset ring-hairline" style={{ background: `var(${v})` }} />
              <Text as="span" variant="micro" tone="strong" className="mt-1 block">{c}</Text>
              <Text as="span" variant="micro" tone="muted" className="block">{use}</Text>
            </li>
          ))}
        </ul>
      </Block>
      <Block title="Type · nine sizes, SF Pro" parts={["Text", "Money"]}>
        <div className="space-y-1.5 text-ink-strong">
          <Text variant="display">+€46.20</Text>
          <Text variant="hero">Hero 32</Text>
          <Text variant="title">Title 28</Text>
          <Text variant="figure">Figure 24 · amounts in a card</Text>
          <Text variant="headline" voice>Headline 20 · its voice</Text>
          <Text variant="body-lg">Body large 17 · rows, buttons</Text>
          <Text variant="body">Body 15 · running text</Text>
          <Text variant="caption" tone="muted">Caption 13 · secondary lines</Text>
          <Text variant="micro" tone="muted">Micro 11 · legal, badges</Text>
        </div>
      </Block>
      <Block title="Radius · three" parts={["Panel"]}>
        <div className="grid grid-cols-3 gap-3">
          {[
            ["rounded-card", "card 16"],
            ["rounded-tile", "tile 12"],
            ["rounded-full", "pill"],
          ].map(([c, l]) => (
            <div key={c}>
              <span className={`block h-14 bg-surface-sunken ring-1 ring-inset ring-hairline ${c}`} />
              <Text as="span" variant="micro" tone="muted" className="mt-1 block">{l}</Text>
            </div>
          ))}
        </div>
      </Block>
      <Block title="Icons" note="One line set on a 24 grid, 1.6 stroke, round ends, drawn in the current text colour. 16–18 px in rows and notes, 20–22 in buttons and bars.">
        <ul className="grid grid-cols-7 gap-y-3 text-ink-strong">
          {Object.entries(Icons)
            .filter(([n]) => !n.startsWith("IconTab"))
            .map(([n, Icon]) => (
              <li key={n} className="grid place-items-center" title={n}>
                <Icon size={22} />
              </li>
            ))}
        </ul>
      </Block>
    </>
  );
}

function Actions() {
  return (
    <>
      <Block title="Button · lg 56, the screen's main action" parts={["Button"]}>
        <div className="space-y-2">
          <Button arrow>Continue</Button>
          <Button variant="secondary">
            <Icons.IconPause size={20} /> Pause Atlas
          </Button>
          <Button variant="danger-outline">Stop Atlas</Button>
          <Button disabled>Hold to start</Button>
        </div>
      </Block>
      <Block title="Button · md 48, inside a card" note="Two side by side when a card asks for an answer: approve or decline a trade, see it, dismiss a tip.">
        <div className="grid grid-cols-2 gap-2">
          <Button size="md" variant="secondary">Decline</Button>
          <Button size="md">Approve</Button>
          <Button size="md" variant="secondary">See the trade</Button>
          <Button size="md" variant="dark">Got it</Button>
        </div>
      </Block>
      <Block title="Button · sm 40, a choice inside a card" note="How to do the step, not whether to: type your rules or say them.">
        <div className="flex gap-2">
          <Button size="sm" variant="dark">
            <Icons.IconPencil size={17} /> Type it
          </Button>
          <Button size="sm" variant="outline">
            <Icons.IconMic size={17} /> Say it
          </Button>
        </div>
      </Block>
      <Block title="How a sheet ends" parts={["SheetActions"]} note="One action, full width; the way out under it in text. A stop is outlined in red; a sheet with nothing to do ends on a grey Done.">
        <div className="space-y-6">
          <SheetActions main={<Button>Save changes</Button>} out="Cancel" onOut={() => {}} />
          <SheetActions main={<Button variant="danger-outline">Stop Atlas</Button>} out="Keep it running" onOut={() => {}} />
          <SheetActions out="Done" onOut={() => {}} />
        </div>
      </Block>
      <Block title="Once answered" parts={["ButtonStatus"]}>
        <ButtonStatus>
          <Icons.IconCheck size={16} /> Declined. Atlas won&apos;t come back with it.
        </ButtonStatus>
      </Block>
      <Block title="Text and icon actions" parts={["TextButton", "IconButton"]}>
        <div className="flex items-center justify-between">
          <TextButton>Why this trade?</TextButton>
          <TextButton size="nav">Done</TextButton>
          <div className="flex">
            <IconButton label="Add">
              <Icons.IconPlus size={22} />
            </IconButton>
            <IconButton label="Close">
              <Icons.IconClose size={22} />
            </IconButton>
          </div>
        </div>
      </Block>
    </>
  );
}

const TONES: [PanelTone, string][] = [
  ["sunken", "Grouped facts"],
  ["outline", "A record or a summary"],
  ["raised", "A card you can tap"],
  ["warn", "Read before going on"],
  ["accent", "Needs you now"],
  ["alert", "Something went wrong"],
  ["success", "It worked"],
];

function Surfaces() {
  return (
    <>
      <Block title="Panel · seven tones" parts={["Panel"]}>
        <div className="grid grid-cols-2 gap-2.5">
          {TONES.map(([tone, use]) => (
            <Panel key={tone} tone={tone} pad="sm" className={tone === "success" ? "col-span-2" : ""}>
              <Text variant="body" weight="semibold">{tone}</Text>
              <Text variant="caption" leading="snug" className="opacity-80">{use}</Text>
            </Panel>
          ))}
        </div>
      </Block>
      <Block title="Notice" parts={["Notice"]}>
        <div className="space-y-2.5">
          <Notice tone="warn">At €5 a trade it can&apos;t trade XAUUSD.</Notice>
          <Notice tone="info">Leverage is at most 1:30 on these markets.</Notice>
          <Panel tone="raised" pad="sm">
            <Notice size="sm" tone="warn">Paused itself after losing €61.30.</Notice>
          </Panel>
        </div>
      </Block>
      <Block title="Hint · same tones, no background" parts={["Hint"]}>
        <div className="space-y-2.5">
          <Hint>Metals and energy. Open 24 hours, Monday to Friday.</Hint>
          <Hint tone="warn">The smallest Gold trade risks about €17.</Hint>
          <Hint tone="success">Checks done. Real money is open now.</Hint>
          <Hint tone="error">The floor has to be below the money you give it.</Hint>
          <Text variant="caption" tone="muted" leading="snug" className="pt-1">Notice when the message is about the whole step or asks you to act. Hint when it explains the control right above it.</Text>
        </div>
      </Block>
      <Block title="Tile and Tag" parts={["Stat", "StatGrid", "Tag"]}>
        <Panel tone="accent">
          <Text variant="headline" tone="strong" voice>I&apos;m planning to buy USDJPY.</Text>
          <StatGrid className="mt-3">
            <Stat label="Size" value="0.06 lot" />
            <Stat label="At risk" value="€9.30" />
            <Stat label="Within limits" value="Yes" tone="gain" />
          </StatGrid>
          <div className="mt-3 flex flex-wrap gap-2">
            <Tag>Sample</Tag>
            <Tag tone="primary">New</Tag>
            <Tag tone="gain">Within plan</Tag>
            <Tag size="md" tone="warn">Margin</Tag>
          </div>
        </Panel>
      </Block>
      <Block title="Timeline" parts={["TimelineItem"]}>
        <ol>
          <TimelineItem dot="primary" last={false} y={10} className="pb-3">
            <Text variant="body" tone="strong">Today</Text>
          </TimelineItem>
          <TimelineItem dot="next" last={false} y={10} className="pb-3">
            <Text variant="body" tone="strong">Usually within a day</Text>
          </TimelineItem>
          <TimelineItem dot="next" last y={10}>
            <Text variant="body" tone="strong">Day 7</Text>
          </TimelineItem>
        </ol>
      </Block>
      <Block title="Price ladder" parts={["PriceLadder"]}>
        <Panel tone="outline" pad="none" className="px-4 py-1.5">
          <PriceLadder
            rows={[
              { label: "Target", price: "1.17300", money: 17.31 },
              { label: "Now", price: "1.16880", money: 6.8, mark: true },
              { label: "Entry", price: "1.16620", entry: true },
              { label: "Stop", price: "1.16280", money: -8.93 },
            ]}
          />
        </Panel>
      </Block>
    </>
  );
}

function Lists() {
  const [on, setOn] = useState(true);
  const [seg, setSeg] = useState<"demo" | "live">("demo");
  const [amt, setAmt] = useState(500);
  return (
    <>
      <Block title="Lists" parts={["ListGroup", "InfoRow", "NavRow", "ToggleRow", "ChoiceRow", "TextRow", "TradeRow"]}>
        <div className="space-y-6">
          <ListGroup title="Rows that do something" footer="A footer explains the group, not each row.">
            <NavRow label="Trading hours" value="Any time" onClick={() => {}} />
            <NavRow label="Verify your identity" sub="A photo of your ID and a selfie." action="Verify" onClick={() => {}} />
            <ToggleRow label="One trade per currency" sub="No EURUSD and EURGBP at once" checked={on} onChange={setOn} />
            <ChoiceRow label="London hours" selected onSelect={() => {}} />
            <ChoiceRow label="Any time" selected={false} onSelect={() => {}} />
          </ListGroup>
          <ListGroup title="Facts">
            <InfoRow label="Most it can lose on one trade" value="€10" />
            <InfoRow label="Practice results" sub="Shown apart, not counted" value="Kept" />
            <InfoRow label="Exit plan" value={`Target 1.17300, stop 1.16280. Both sit on ${BRAND}'s server and work with your phone off.`} stacked />
            <InfoRow label="Result after costs" value={<Money value={21.8} variant="body" tone="result" weight="semibold" />} emphasis />
          </ListGroup>
          <ListGroup title="Words and trades">
            <TextRow lead={<Text as="span" variant="body" tone="muted" numeric className="w-4">1</Text>} label="Close all before a rate decision" sub="From your words" action={<TextButton size="caption">Remove</TextButton>} />
            <TradeRow market="EURUSD" sub="Buy · Hit target · 14 Dec" pnl={21.8} onClick={() => {}} />
          </ListGroup>
          <ListGroup tone="sunken" title="Inside another card: sunken">
            <TextRow label="Buy USDJPY" sub="Its smallest trade risks over your limit." action={<Text as="span" variant="caption" tone="muted">09:40</Text>} />
          </ListGroup>
        </div>
      </Block>
      <Block title="Choices" parts={["Chip", "Segmented", "OptionCard", "AmountStepper", "Toggle", "StepProgress"]}>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Chip label="EURUSD" selected onToggle={() => {}} />
            <Chip label="XAUUSD" badge="Gold" selected={false} onToggle={() => {}} />
          </div>
          <Segmented label="Account" value={seg} onChange={setSeg} options={[{ value: "demo", label: "Practice" }, { value: "live", label: "Real money" }]} />
          <OptionCard title="Asks before each trade" body="It waits 60 seconds for your answer." selected onSelect={() => {}} />
          <Panel>
            <AmountStepper value={amt} onChange={setAmt} min={100} max={2000} step={100} label="Amount" />
          </Panel>
          <div className="flex items-center gap-4">
            <Toggle label="On" checked={on} onChange={setOn} />
            <div className="flex-1">
              <StepProgress total={6} current={2} />
            </div>
          </div>
        </div>
      </Block>
      <Block title="Avatars" parts={["AutopilotAvatar"]}>
        <div className="flex gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <AutopilotAvatar key={i} avatar={{ character: i, color: i + 1 }} size={44} />
          ))}
        </div>
      </Block>
    </>
  );
}

/** What the system is, counted from usage.json and the build's checks. */
const CHECKS = 13; // rules in scripts/check-ds.mjs; the build fails on any problem
function Numbers() {
  const c = usage.coverage;
  const items: [string | number, string][] = [
    [c.parts, `parts: ${c.byLevel.atoms} atoms, ${c.byLevel.molecules} molecules, ${c.byLevel.organisms} organisms, ${c.byLevel.templates} templates`],
    [c.onScreens === c.parts ? "All" : c.onScreens, "used on a real screen; none made only for show"],
    [9, "text styles, SF Pro; set only through <Text>"],
    [COLORS.length, `colour tokens, sampled from the ${BRAND} app`],
    [CHECKS, "design checks in every build, 0 problems"],
  ];
  return (
    <ul className="mt-6 grid grid-cols-5 gap-3">
      {items.map(([n, l]) => (
        <li key={l}>
          <Panel tone="sunken" className="h-full">
            <Text variant="title" tone="strong" numeric>{n}</Text>
            <Text variant="caption" tone="muted" leading="snug" className="mt-1">{l}</Text>
          </Panel>
        </li>
      ))}
    </ul>
  );
}

export function DesignSystemPage({ part, wide = false }: { part: Part; wide?: boolean }) {
  const title = PARTS.find((p) => p.id === part)?.title ?? "Design system";
  const n = PARTS.findIndex((p) => p.id === part) + 1;
  if (wide) {
    return (
      <Wide.Provider value>
        <div className="px-12 pt-10 pb-12">
          <Text variant="overline">Design system · {n} of {PARTS.length}</Text>
          <Text as="h1" variant="hero" tone="strong" className="mt-1">{title}</Text>
          <Text variant="body-lg" tone="default" leading="snug" className="mt-2 max-w-[760px]">
            The same components every screen is built from. Storybook has each one with its controls and states.
          </Text>
          {part === "foundations" && <Numbers />}
          <div className="mt-8">
            {part === "foundations" && <Foundations />}
            {part === "actions" && <Actions />}
            {part === "surfaces" && <Surfaces />}
            {part === "lists" && <Lists />}
          </div>
        </div>
      </Wide.Provider>
    );
  }
  return (
    <FlowScreen nav={<NavBar title={`Design system · ${title}`} back="/" />} bodyClassName="pt-3 pb-10">
        {part === "foundations" && <Foundations />}
        {part === "actions" && <Actions />}
        {part === "surfaces" && <Surfaces />}
        {part === "lists" && <Lists />}
    </FlowScreen>
  );
}
