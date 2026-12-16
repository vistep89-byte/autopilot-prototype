"use client";
import { Text } from "@/ui/atoms/Text";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Press and hold to commit. Letting go early cancels and the fill drains back.
 * Deliberate friction for the one irreversible-feeling moment: handing over control.
 * Works with pointer and keyboard (hold Space/Enter).
 */
export function HoldButton({
  label,
  holdingLabel,
  onComplete,
  duration = 1500,
  disabled,
}: {
  label: string;
  holdingLabel: string;
  onComplete: () => void;
  duration?: number;
  disabled?: boolean;
}) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const raf = useRef<number | null>(null);
  const start = useRef(0);
  const done = useRef(false);

  const stop = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    setHolding(false);
    if (!done.current) setProgress(0);
  }, []);

  const begin = useCallback(() => {
    if (disabled || done.current || raf.current) return;
    setHolding(true);
    start.current = performance.now();
    const loop = (t: number) => {
      const p = Math.min(1, (t - start.current) / duration);
      setProgress(p);
      if (p >= 1) {
        raf.current = null;
        done.current = true;
        setHolding(false);
        navigator.vibrate?.(20);
        onComplete();
        return;
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  }, [disabled, duration, onComplete]);

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  return (
    <Text as="button" variant="body-lg" tone="onColor"
      type="button"
      disabled={disabled}
      aria-label={`${label}. Press and hold for ${duration / 1000} seconds.`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); begin(); }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); begin(); } }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-14 w-full touch-none select-none overflow-hidden rounded-full bg-primary transition-transform duration-150 [-webkit-touch-callout:none] active:scale-[0.985] disabled:bg-primary-disabled"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-[#8f0027]"
        style={{ width: `${progress * 100}%`, transition: holding ? "none" : "width 250ms ease-out" }}
      />
      <span className="relative">{holding ? holdingLabel : label}</span>
    </Text>
  );
}
