"use client";

import { Suspense } from "react";
import { SetupFlow } from "@/features/setup/SetupFlow";
import { useApp } from "@/sim/store";

export default function SetupPage() {
  const { ready } = useApp();
  return ready ? (
    <Suspense>
      <SetupFlow />
    </Suspense>
  ) : null;
}
