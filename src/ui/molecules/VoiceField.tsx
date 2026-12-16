"use client";
import { textStyle } from "@/ui/atoms/Text";
import { Text } from "@/ui/atoms/Text";

import { useEffect, useState } from "react";
import { IconMic } from "@/ui/atoms/icons";

/**
 * VoiceField — a text field you can also talk into: the mic sits inside it, bottom right.
 * Used wherever the client tells Autopilot something in their own words (setup, notes on a trade).
 * The prototype has no speech engine: listening fills in `spoken` after a moment.
 */
export function VoiceField({
  label,
  value,
  onChange,
  placeholder,
  listeningText,
  spoken,
  sayLabel,
  stopLabel,
  rows = 5,
  startListening = false,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  placeholder: string;
  listeningText: string;
  spoken: string;
  sayLabel: string;
  stopLabel: string;
  rows?: number;
  startListening?: boolean;
  className?: string;
}) {
  const [listening, setListening] = useState(startListening && !value);
  useEffect(() => {
    if (!listening) return;
    const id = setTimeout(() => {
      onChange(spoken);
      setListening(false);
    }, 1600);
    return () => clearTimeout(id);
  }, [listening, onChange, spoken]);
  return (
    <div className={`relative ${className}`}>
      <textarea
        aria-label={label}
        value={listening ? "" : value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={listening ? listeningText : placeholder}
        rows={rows}
        className={`w-full resize-none rounded-card bg-surface p-4 pb-14 ${textStyle({ variant: "body-lg", tone: "strong", leading: "snug" })} ring-1 ring-inset ring-hairline outline-none placeholder:text-ink-muted focus:shadow-[0_0_0_2px_var(--ap-text-strong)]`}
      />
      <button
        type="button"
        onClick={() => setListening(!listening)}
        aria-label={listening ? stopLabel : sayLabel}
        className={`absolute bottom-3 right-3 grid size-11 place-items-center rounded-full ${listening ? "bg-primary text-white" : "bg-surface-control text-ink-strong active:bg-surface-control-pressed"}`}
      >
        <IconMic size={20} />
      </button>
      {listening && <Text variant="caption" tone="primary" className="absolute bottom-6 left-4">{listeningText}</Text>}
    </div>
  );
}
