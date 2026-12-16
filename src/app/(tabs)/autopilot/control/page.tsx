"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ControlCenter } from "@/features/autopilot/ControlCenter";
import { useApp } from "@/sim/store";

function Control() {
  const search = useSearchParams();
  const { ready } = useApp();
  if (!ready) return null;
  return <ControlCenter focusId={search.get("id") ?? undefined} />;
}

export default function Page() {
  return (
    <Suspense>
      <Control />
    </Suspense>
  );
}
