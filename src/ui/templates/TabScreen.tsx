import type { ReactNode } from "react";
import { CoachMark } from "@/ui/molecules/CoachMark";
import { TabBar } from "@/ui/organisms/TabBar";

/**
 * TabScreen — every screen under a tab: Trading, Autopilot, My Profile.
 * One scrolling column under the status bar, the tab bar fixed at the bottom, and the coach mark that points at
 * the new tab once. A screen inside starts with its NavBar and ends with its RiskNote.
 */
export function TabScreen({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto overscroll-contain pt-[var(--safe-top)]">{children}</main>
      <CoachMark />
      <TabBar />
    </>
  );
}
