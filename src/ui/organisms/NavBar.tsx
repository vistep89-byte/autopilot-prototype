"use client";
import { Text } from "@/ui/atoms/Text";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { IconArrowLeft, IconClose } from "@/ui/atoms/icons";

/**
 * The broker's app nav: one action slot on each side, centred title.
 * The broker's app puts the CFD risk warning behind a red ⚠ here; it read as an alarm, so the
 * warning is a line of text at the end of each screen instead (see RiskNote).
 */
export function NavBar({
  title,
  back,
  onBack,
  close,
  left,
  right,
}: {
  title: string;
  back?: string | true;
  onBack?: () => void;
  close?: () => void;
  left?: ReactNode;
  right?: ReactNode;
}) {
  const router = useRouter();
  const goBack = () => {
    if (onBack) return onBack();
    if (typeof back === "string") router.push(back);
    else router.back();
  };
  return (
    <>
      <header className="relative flex h-12 shrink-0 items-center justify-center px-12">
        {(back || onBack) && (
          <button aria-label="Back" onClick={goBack} className="absolute left-2 grid size-11 place-items-center text-ink-strong">
            <IconArrowLeft size={24} />
          </button>
        )}
        {close && (
          <button aria-label="Close" onClick={close} className="absolute left-2 grid size-11 place-items-center text-ink-strong">
            <IconClose size={22} />
          </button>
        )}
        {left && !back && !onBack && !close && <div className="absolute left-2 flex items-center">{left}</div>}
        <Text as="h1" variant="headline" tone="strong" weight="regular" className="truncate">{title}</Text>
        {right && <div className="absolute right-2 flex items-center">{right}</div>}
      </header>
    </>
  );
}

