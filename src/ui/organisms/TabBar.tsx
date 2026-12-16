"use client";
import { Text } from "@/ui/atoms/Text";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { copy } from "@/content/copy";
import { useApp } from "@/sim/store";
import { IconTabAutopilot, IconTabProfile, IconTabTrading } from "@/ui/atoms/icons";

/** The broker app's wine tab bar, now with a third tab. */
export function TabBar() {
  const path = usePathname();
  const { state, ready } = useApp();
  const tabs = [
    { href: "/", label: copy.tabs.trading, Icon: IconTabTrading, active: path === "/" },
    { href: "/autopilot", label: copy.tabs.autopilot, Icon: IconTabAutopilot, active: path.startsWith("/autopilot"), isNew: ready && !state.seenAutopilotTab },
    { href: "/profile", label: copy.tabs.profile, Icon: IconTabProfile, active: path.startsWith("/profile") },
  ];
  return (
    <nav
      aria-label="Main"
      className="relative z-20 shrink-0 rounded-t-[22px] bg-tabbar pb-[max(var(--safe-bottom),10px)] pt-2 text-tabbar-ink"
    >
      <ul className="grid grid-cols-3">
        {tabs.map(({ href, label, Icon, active, isNew }) => (
          <li key={href} className="flex justify-center">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              data-tab={href}
              className={`relative flex min-w-20 flex-col items-center gap-1 rounded-xl px-3 py-1 transition-opacity ${active ? "opacity-100" : "opacity-55"}`}
            >
              <span className="relative">
                <Icon size={25} />
                {isNew && (
                  <Text as="span" variant="micro" tone="onColor" weight="semibold" caps className="absolute -right-5 -top-1.5 rounded-full bg-primary px-1.5 py-[1px]">
                    {copy.tabs.newBadge}
                  </Text>
                )}
              </span>
              <Text as="span" variant="micro" weight={active ? "medium" : undefined}>{label}</Text>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
