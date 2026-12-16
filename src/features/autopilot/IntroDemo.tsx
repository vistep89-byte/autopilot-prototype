"use client";
import { Text } from "@/ui/atoms/Text";
import { Stat, StatGrid } from "@/ui/molecules/Stat";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { IconCheck, IconChevronRight, IconClose, IconPause, IconSliders, IconStop } from "@/ui/atoms/icons";
import { Button, ButtonStatus } from "@/ui/atoms/Button";
import { SectionHeader } from "@/ui/molecules/Section";
import { IconButton } from "@/ui/atoms/IconButton";

const STEPS = 4;
const NAME = "Atlas";
const AVATAR = { character: 0, color: 0 };

/**
 * A trade from start to end, told in four steps with the real components' look.
 * The person moves through it at their own pace (nothing plays by itself, so nothing to pause);
 * the first step can be answered for real ("Try it"). It's the actual UI, and a screen reader can follow it.
 */
export function IntroDemo() {
  const t = copy.intro;
  const [frame, setFrame] = useState(0);
  const [declined, setDeclined] = useState(false);
  const [approved, setApproved] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!declined) return;
    const id = setTimeout(() => setDeclined(false), 2200);
    return () => clearTimeout(id);
  }, [declined]);

  const go = (n: number) => {
    setFrame(n);
    setDeclined(false);
  };

  const approve = () => {
    setApproved(true);
    setTimeout(() => {
      setFrame(1);
      setApproved(false);
    }, 450);
  };

  const f = t.demo[frame];
  // Hidden, it folds to one row the person can open again.
  if (hidden) {
    return (
      <Text as="button" variant="body" tone="strong" type="button" onClick={() => setHidden(false)} className="flex min-h-12 w-full items-center justify-between rounded-card bg-surface-sunken px-4">
        {t.demoTitle} <IconChevronRight size={18} className="text-ink-muted" />
      </Text>
    );
  }
  // A tap anywhere on the card moves on; the Approve and Decline buttons answer instead.
  const next = () => { if (frame !== 0) go((frame + 1) % STEPS); };
  return (
    <section aria-roledescription="carousel" aria-label={t.demoTitle} className="rounded-card bg-surface-sunken p-3.5">
      <div className="flex items-center justify-between">
        <SectionHeader as="h2" className="mb-0 pl-0.5">{t.demoTitle}</SectionHeader>
        <IconButton label={t.demoHide} tone="muted" onClick={() => setHidden(true)} className="-my-2.5 -mr-2.5">
          <IconClose size={18} />
        </IconButton>
      </div>
      <div className="mt-2">
        <div className="flex gap-1">
          {Array.from({ length: STEPS }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Step ${i + 1}: ${t.demo[i].caption}`}
              aria-current={i === frame}
              onClick={() => go(i)}
              className="relative h-6 flex-1"
            >
              <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-surface-pressed">
                {i <= frame && <span className="absolute inset-0 bg-ink-strong" />}
              </span>
            </button>
          ))}
        </div>
      </div>

      <Text variant="caption" tone="muted" className="mt-1">
        {f.caption}
      </Text>

      <div key={frame} aria-live="polite" onClick={next} className={`mt-2.5 rounded-card bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,.06)] ${frame !== 0 ? "cursor-pointer active:bg-surface-sunken" : ""}`}>
        <div className="flex items-center gap-2.5">
          <AutopilotAvatar avatar={AVATAR} size={28} />
          <Text variant="caption" tone="muted" className="flex-1">{frame === 0 ? `${NAME} needs your approval` : frame === 3 ? "Your controls" : NAME}</Text>
          <Text as="span" variant="micro" tone="muted" className="rounded-full bg-surface-muted px-2 py-0.5">{t.sample}</Text>
        </div>
        <Text variant="headline" tone="strong" voice leading="snug" className="mt-2.5">{f.say}</Text>
        <Text variant="body" tone="default" leading="snug" className="mt-1.5">{f.note}</Text>

        {frame === 0 && (
          <>
            <StatGrid cols={3} className="mt-3">
              <Stat label="Size" value="0.03 lot" />
              <Stat label="At risk" value="€8.93" />
              <Stat label="Within limits" value="Yes" tone="gain" />
            </StatGrid>
            {declined ? (
              <ButtonStatus className="mt-3">
                <IconCheck size={15} /> {t.demoDeclined}
              </ButtonStatus>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="md" variant="secondary" onClick={() => setDeclined(true)}>
                  Decline
                </Button>
                <Button size="md" onClick={approve} className={approved ? "!bg-primary-pressed" : ""}>
                  {approved ? "✓ Approved" : "Approve"}
                </Button>
              </div>
            )}
            {!declined && <Text variant="caption" tone="muted" className="mt-2 text-center">{t.demoTry}</Text>}
          </>
        )}
        {frame === 1 && (
          <StatGrid cols={3} className="mt-3">
            <Stat label="Filled at" value="1.16620" />
            <Stat label="Target" value="1.17300" />
            <Stat label="Stop" value="1.16280" />
          </StatGrid>
        )}
        {frame === 2 && (
          <StatGrid cols={3} className="mt-3">
            <Stat label="Bought at" value="1.16620" />
            <Stat label="Sold at" value="1.17300" />
            <Stat label="Result" value="+€17.31" tone="gain" />
          </StatGrid>
        )}
        {frame === 3 && (
          <Text as="div" variant="caption" tone="strong" className="mt-3 grid grid-cols-3 gap-2" aria-hidden>
            {[
              [IconPause, "Pause"],
              [IconSliders, "Limits"],
              [IconStop, "Stop"],
            ].map(([Icon, label]) => {
              const I = Icon as typeof IconPause;
              return (
                <span key={label as string} className="flex flex-col items-center gap-1 rounded-tile bg-surface-sunken py-2.5">
                  <I size={18} /> {label as string}
                </span>
              );
            })}
          </Text>
        )}
        {frame !== 0 && <Text variant="caption" tone="muted" className="mt-3 text-center">{frame === STEPS - 1 ? t.demoAgain : t.demoNext}</Text>}
      </div>
    </section>
  );
}
