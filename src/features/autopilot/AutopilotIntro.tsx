"use client";
import { ScreenFooter } from "@/ui/templates/FlowScreen";
import { Text } from "@/ui/atoms/Text";

import { useRouter } from "next/navigation";
import { copy } from "@/content/copy";
import { Button } from "@/ui/atoms/Button";
import { IconChevronRight } from "@/ui/atoms/icons";
import { IntroDemo } from "./IntroDemo";
import { SectionHeader } from "@/ui/molecules/Section";

/**
 * First contact: someone who has never heard of Autopilot.
 * Order follows their questions: what is it → what does it look like (the demo) → is it safe (promises)
 * → the doubts left (questions) → try it without risk. The button stays in reach all the way down.
 */
export function AutopilotIntro() {
  const router = useRouter();
  const t = copy.intro;
  return (
    <div className="flex min-h-full flex-col">
      <div className="px-5 pt-7">
        <div className="text-center">
          <Text as="h1" variant="display" tone="strong" leading="tight">{t.title}</Text>
          <Text variant="body-lg" tone="default" voice leading="snug" className="mx-auto mt-2 max-w-[20rem]">{t.lead}</Text>
        </div>

        <div className="mt-6"><IntroDemo /></div>

        {/* Three promises, one line each, one voice. "Every trade explained" is what the demo above shows. */}
        <ul className="mt-7 space-y-3">
          {t.bullets.map((line) => (
            <li key={line} className="flex gap-3">
              <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-primary" />
              <Text variant="body-lg" tone="strong" leading="snug">{line}</Text>
            </li>
          ))}
        </ul>

        <SectionHeader as="h2" className="mt-8">{t.faqTitle}</SectionHeader>
        {/* ds-allow: the long intro is a draft (?intro=1); its questions open in place, they are not rows */}
        <div className="divide-y divide-hairline border-y border-hairline">
          {t.faq.map(([q, a]) => (
            <details key={q} className="group">
              <Text as="summary" variant="body-lg" tone="strong" className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-2 [&::-webkit-details-marker]:hidden">
                <span className="flex-1">{q}</span>
                <IconChevronRight size={18} className="shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-90" />
              </Text>
              <Text variant="body" tone="default" leading="snug" className="pb-3.5 pr-7">{a}</Text>
            </details>
          ))}
        </div>

        <Text variant="micro" tone="muted" leading="snug" className="mt-6 pb-4 text-center">{copy.riskShort}</Text>
      </div>

      <ScreenFooter sticky fade over="tabs" className="mt-auto">
        <Button arrow onClick={() => router.push("/setup")}>{t.cta}</Button>
      </ScreenFooter>
    </div>
  );
}
