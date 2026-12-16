"use client";
import { ScreenFooter } from "@/ui/templates/FlowScreen";
import { Text } from "@/ui/atoms/Text";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { copy } from "@/content/copy";
import { Button } from "@/ui/atoms/Button";
import { Tag } from "@/ui/atoms/Tag";
import { IconCheck, IconClock, IconShield, IconStop } from "@/ui/atoms/icons";
import { IntroVideo } from "./IntroVideo";

const POINT_ICONS = [IconClock, IconCheck, IconShield, IconStop] as const;

/**
 * First contact, short: eyebrow, one message and what it means, three lines, then two ways on:
 * set one up, or watch how it works first. No link to the questions for now; they may move under How it works later.
 */
export function IntroLanding({ openVideo = false }: { openVideo?: boolean }) {
  const router = useRouter();
  const t = copy.intro;
  const l = t.landing;
  // The walk-through draft opens only from the review canvas link (?video=1), not from the page.
  const [video, setVideo] = useState(openVideo);

  return (
    <div className="flex min-h-full flex-col px-5 pt-14">
      <div className="text-center">
        <Tag>{l.tag}</Tag>
        <Text as="h1" variant="hero" tone="strong" className="mx-auto mt-3 max-w-[19rem]">{l.headline}</Text>
        <Text variant="body-lg" tone="default" leading="snug" className="mx-auto mt-3 max-w-[21rem]">{l.description}</Text>
      </div>

      <ul className="mt-8 space-y-3.5">
        {l.points.map((line, i) => {
          const I = POINT_ICONS[i];
          return (
            <li key={line} className="flex items-center gap-3">
              <Text as="span" tone="primary" className="grid size-9 shrink-0 place-items-center rounded-tile bg-primary-tint">
                <I size={18} />
              </Text>
              <Text variant="body-lg" tone="strong" className="truncate">{line}</Text>
            </li>
          );
        })}
      </ul>

      <ScreenFooter sticky fade over="tabs" className="-mx-5 mt-auto">
        <Button onClick={() => router.push("/setup")}>{t.cta}</Button>
        {/* What this opens is not decided yet (a video, a page): for now it does nothing. The walk-through draft is on the canvas. */}
        <Button variant="outline" className="mt-2.5">
          {l.watch}
        </Button>
        <Text variant="micro" tone="muted" leading="snug" className="mt-4 text-center">{copy.riskShort}</Text>
      </ScreenFooter>

      <IntroVideo open={video} onClose={() => setVideo(false)} />
    </div>
  );
}
