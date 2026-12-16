"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AutopilotIntro } from "@/features/autopilot/AutopilotIntro";
import { IntroLanding } from "@/features/autopilot/IntroLanding";
import { AutopilotList } from "@/features/autopilot/AutopilotList";
import { useApp } from "@/sim/store";

function Tab() {
  const { state, dispatch, ready } = useApp();
  const search = useSearchParams();
  useEffect(() => {
    if (ready && !state.seenAutopilotTab) dispatch({ type: "markTabSeen" });
  }, [ready, state.seenAutopilotTab, dispatch]);
  if (!ready) return null;
  if (state.autopilots.length > 0) return <AutopilotList autopilots={state.autopilots} />;
  // The shorter first visit is the one on the canvas (A2). ?intro=1 keeps the earlier, longer one with its questions.
  if (search.get("intro") === "1") return <AutopilotIntro />;
  return <IntroLanding openVideo={search.get("video") === "1"} />;
}

export default function AutopilotTab() {
  return (
    <Suspense>
      <Tab />
    </Suspense>
  );
}
