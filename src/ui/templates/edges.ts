"use client";
import { useCallback, useEffect, useState, type Ref } from "react";

/**
 * Whether content runs on under a pinned bar at the bottom of a scroller.
 * iOS draws the hairline over a toolbar only then: a short sheet or step ends in clean white,
 * a long one shows where its text goes under the buttons. Every sheet and flow footer uses this.
 * Returns a ref for the scroller (merged with the caller's own) and the answer.
 */
export function useContentBelow<T extends HTMLElement>(outer?: Ref<T>): [(el: T | null) => void, boolean] {
  const [below, setBelow] = useState(false);
  // The scroller itself, as state: a sheet mounts it only when it opens, and the watch starts then.
  const [el, setEl] = useState<T | null>(null);
  useEffect(() => {
    if (!el) return;
    const check = () => setBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 1);
    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    const mo = new MutationObserver(() => { check(); for (const c of Array.from(el.children)) ro.observe(c); });
    for (const c of Array.from(el.children)) ro.observe(c);
    mo.observe(el, { childList: true, subtree: true });
    return () => { el.removeEventListener("scroll", check); ro.disconnect(); mo.disconnect(); };
  }, [el]);
  const ref = useCallback((node: T | null) => {
    setEl(node);
    assignRef(outer, node);
  }, [outer]);
  return [ref, below];
}

/** Hands the node on to the caller's own ref, whichever kind it is. */
function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) (ref as { current: T | null }).current = node;
}

/**
 * On a phone the status bar belongs to iOS, so a sheet's dimmed backdrop can't reach it and it stays white.
 * While a sheet is open, the page's theme-color takes the colour the backdrop gives white, so the bar dims too.
 */
export function useStatusBarTint(on: boolean, color: string) {
  useEffect(() => {
    if (!on) return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) return;
    const before = meta.content;
    meta.content = color;
    return () => { meta.content = before; };
  }, [on, color]);
}

/** White under the sheet backdrop (black at 40%). */
export const DIMMED_WHITE = "#999999";
