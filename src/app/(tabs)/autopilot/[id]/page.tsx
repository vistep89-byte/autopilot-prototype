"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AutopilotPage } from "@/features/autopilot/AutopilotPage";
import { useApp } from "@/sim/store";

function Detail() {
  const { id } = useParams<{ id: string }>();
  const search = useSearchParams();
  const { state, ready } = useApp();
  if (!ready) return null;
  const a = state.autopilots.find((x) => x.id === id);
  if (!a) {
    return (
      <div className="p-8 text-center text-ink-muted">
        This Autopilot no longer exists. <Link className="text-link" href="/autopilot">Back to Autopilot</Link>
      </div>
    );
  }
  return (
    <AutopilotPage
      autopilot={a}
      tab={search.get("tab") ?? undefined}
      openTrade={search.get("why") ?? undefined}
      openSheet={search.get("sheet") ?? undefined}
    />
  );
}

export default function Page() {
  return (
    <Suspense>
      <Detail />
    </Suspense>
  );
}
