"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { DesignSystemPage, PARTS, type Part } from "@/features/design-system/DesignSystemPage";

function Inner() {
  const q = useSearchParams();
  const p = q.get("part");
  const part = (PARTS.some((x) => x.id === p) ? p : "foundations") as Part;
  // wide: the 1200 px library sheet the review canvas shows; the phone layout otherwise.
  return <DesignSystemPage part={part} wide={q.has("wide")} />;
}

export default function Page() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
