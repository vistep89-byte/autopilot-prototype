"use client";
import { Text } from "@/ui/atoms/Text";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/** A short message above the tab bar. Used for features of the broker's app that this prototype leaves as they are. */
export function useToast(): [ReactNode, (text: string) => void] {
  const [text, setText] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((t: string) => {
    if (timer.current) clearTimeout(timer.current);
    setText(t);
    timer.current = setTimeout(() => setText(null), 2600);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const node = text ? (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--tabbar-h)+max(var(--safe-bottom),10px)+10px)] z-40 flex justify-center px-6">
      <Text variant="body" tone="onColor" leading="snug" role="status" className="max-w-[340px] rounded-2xl bg-ink-strong px-4 py-3 text-center shadow-[0_12px_32px_rgba(0,0,0,.28)] animate-[rise-in_250ms_ease-out]">
        {text}
      </Text>
    </div>
  ) : null;
  return [node, show];
}
