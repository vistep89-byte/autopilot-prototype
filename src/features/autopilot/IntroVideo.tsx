"use client";
import { Text } from "@/ui/atoms/Text";

import { useEffect, useState } from "react";
import { copy } from "@/content/copy";
import { AutopilotAvatar } from "@/ui/atoms/AutopilotAvatar";
import { Sheet, SheetActions } from "@/ui/organisms/Sheet";
import { Stat, StatGrid } from "@/ui/molecules/Stat";
import { IconPause, IconPlay, IconSliders, IconStop } from "@/ui/atoms/icons";
import { IconButton } from "@/ui/atoms/IconButton";
import { TextButton } from "@/ui/atoms/TextButton";

const AVATAR = { character: 0, color: 0 };
const SCENE_MS = 4500;

/** What each scene shows under Atlas's words: the numbers a real recording would show. */
const SCENE_TILES: [string, string, "gain"?][][] = [
  [["Size", "0.03 lot"], ["At risk", "€8.93"], ["Within limits", "Yes", "gain"]],
  [["Filled at", "1.16620"], ["Target", "1.17300"], ["Stop", "1.16280"]],
  [["Bought at", "1.16620"], ["Sold at", "1.17300"], ["Result", "+€17.31", "gain"]],
];

/**
 * The walk-through as a short film made of the app's own screens: one trade from the request to the controls.
 * It plays only when asked, holds each scene long enough to read, and the caption doubles as subtitles.
 * In the product this is a recorded video with sound and subtitles; the scenes and words stay the same.
 */
export function IntroVideo({ open, onClose }: { open: boolean; onClose: () => void }) {
  // The player mounts each time the sheet opens, so it always starts from the beginning.
  return (
    <Sheet open={open} onClose={onClose} title={copy.intro.landing.video.title} footer={<SheetActions out="Done" onOut={onClose} />}>
      <Player />
    </Sheet>
  );
}

function Player() {
  const t = copy.intro;
  const v = t.landing.video;
  const scenes = t.demo;
  const total = scenes.length * SCENE_MS;
  const [ms, setMs] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setMs((m) => {
        const n = m + 100;
        if (n >= total) {
          setPlaying(false);
          return total;
        }
        return n;
      });
    }, 100);
    return () => clearInterval(id);
  }, [playing, total]);

  const scene = Math.min(scenes.length - 1, Math.floor(ms / SCENE_MS));
  const s = scenes[scene];
  const ended = ms >= total;
  const clock = (x: number) => `0:${String(Math.floor(x / 1000)).padStart(2, "0")}`;

  return (
    <>
      <div className="rounded-card bg-surface-sunken p-4">
        <div key={scene} className="min-h-[232px] rounded-card bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,.06)]" aria-hidden>
          <div className="flex items-center gap-2.5">
            <AutopilotAvatar avatar={AVATAR} size={28} />
            <Text variant="caption" tone="muted" className="flex-1">{scene === 0 ? "Atlas needs your approval" : scene === 3 ? "Your controls" : "Atlas"}</Text>
          </div>
          <Text variant="headline" tone="strong" voice leading="snug" className="mt-2.5">{s.say}</Text>
          <Text variant="body" tone="default" leading="snug" className="mt-1.5">{s.note}</Text>
          {scene < 3 ? (
            <StatGrid className="mt-3">
              {SCENE_TILES[scene].map(([label, value, tone]) => (
                <Stat key={label} label={label} value={value} tone={tone === "gain" ? "gain" : tone === "loss" ? "loss" : "strong"} />
              ))}
            </StatGrid>
          ) : (
            <Text as="div" variant="caption" tone="strong" className="mt-3 grid grid-cols-3 gap-2">
              {([[IconPause, "Pause"], [IconSliders, "Limits"], [IconStop, "Stop"]] as const).map(([I, label]) => (
                <span key={label} className="flex flex-col items-center gap-1 rounded-tile bg-surface-sunken py-2.5">
                  <I size={18} /> {label}
                </span>
              ))}
            </Text>
          )}
        </div>

        {/* Subtitles: what the voice-over says in this scene. */}
        <Text variant="body-lg" tone="strong" leading="snug" aria-live="polite" className="mt-3 min-h-12 text-center">{s.caption}</Text>

        <div className="mt-1 flex items-center gap-2">
          <IconButton
            label={playing ? v.pause : v.play}
            onClick={() => (ended ? (setMs(0), setPlaying(true)) : setPlaying((p) => !p))}
            className="-ml-2.5"
          >
            {playing ? <IconPause size={20} /> : <IconPlay size={20} />}
          </IconButton>
          <span className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-surface-pressed" aria-hidden>
            <span className="absolute inset-y-0 left-0 bg-ink-strong" style={{ width: `${(ms / total) * 100}%` }} />
          </span>
          <Text as="span" variant="caption" tone="muted" numeric className="w-20 text-right">{clock(ms)} / {clock(total)}</Text>
        </div>
      </div>
      {ended && (
        <div className="mt-3 text-center">
          <TextButton onClick={() => { setMs(0); setPlaying(true); }}>{v.again}</TextButton>
        </div>
      )}
    </>
  );
}
