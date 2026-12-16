"use client";
import { useState } from "react";
import { ListGroup, NavRow, TextRow } from "@/ui/molecules/List";
import { SectionHeader } from "@/ui/molecules/Section";
import { Text } from "@/ui/atoms/Text";
import { copy } from "@/content/copy";
import { DemoController } from "@/features/demo/DemoController";

import type { ProfileCheck } from "@/domain/profile";
import { useApp } from "@/sim/store";
import { NavBar } from "@/ui/organisms/NavBar";
import { BRAND } from "@/content/brand";

/** The broker app's own profile, as far as the Autopilot needs it. Rows that still need the client are actions. */
export default function ProfilePage() {
  const { state, dispatch } = useApp();
  const p = state.profile;
  // Open on arrival: tapping My Profile is how a reviewer finds the other moments, so the list shows at once.
  const [demo, setDemo] = useState(true);
  const rows: [string, string, ProfileCheck?][] = [
    ["Personal info", "Completed"],
    ["Documents", p.verified ? "Verified" : "To do · needed for real money", p.verified ? undefined : "verified"],
    ["Appropriateness Test", p.appropriate ? "Passed · Speculative, some experience" : "To do · needed for real money", p.appropriate ? undefined : "appropriate"],
    ["Economic Profile", "Completed"],
    ["W-8BEN form", p.w8ben ? "Signed" : "Not signed · only needed for US stocks", p.w8ben ? undefined : "w8ben"],
    ["Security", "Face ID on"],
  ];
  return (
    <>
      <NavBar title="My Profile" />
      <div className="px-5 pt-4">
        <Text variant="title" tone="strong">{state.profile.name}</Text>
        <Text variant="body" tone="muted">{BRAND} Europe · Retail client</Text>
      </div>
      {/* The checks real money needs: a row that starts one says so in blue, like every action row. */}
      <ListGroup as="ul" className="mx-5 mt-5">
        {rows.map(([label, value, check]) => (
          <li key={label}>
            {check ? (
              <NavRow label={label} sub={value} action={check === "w8ben" ? "Sign" : "Start"} onClick={() => dispatch({ type: "completeCheck", check })} />
            ) : (
              <TextRow label={label} sub={value} />
            )}
          </li>
        ))}
      </ListGroup>
      <Text variant="caption" tone="muted" className="px-5 pt-4">
        Autopilot pre-fills its setup from your Appropriateness Test and Economic Profile, so you aren&apos;t asked the same questions twice.
      </Text>
      <section className="mx-5 mt-8 pb-8">
        <SectionHeader as="h2">{copy.demo.profileGroup}</SectionHeader>
        <ListGroup>
          <NavRow label={copy.demo.profileRow} sub={copy.demo.profileSub} onClick={() => setDemo(true)} />
        </ListGroup>
      </section>
      <DemoController open={demo} onClose={() => setDemo(false)} />
    </>
  );
}
