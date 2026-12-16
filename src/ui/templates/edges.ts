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

/**
 * Whether a sticky bar has reached the top of its scroller and is now pinned there.
 * Only then does it need its own ground: white over the status bar above it, and the hairline under it
 * that iOS draws under a pinned bar, so the rows passing beneath don't run into it.
 */
export function useStuck<T extends HTMLElement>(): [(el: T | null) => void, boolean] {
  const [stuck, setStuck] = useState(false);
  const [el, setEl] = useState<T | null>(null);
  useEffect(() => {
    if (!el) return;
    let scroller: HTMLElement | null = el.parentElement;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if (!scroller) return;
    const box = scroller;
    const check = () => {
      const pad = parseFloat(getComputedStyle(el).top) || 0;
      setStuck(box.scrollTop > 0 && el.getBoundingClientRect().top - box.getBoundingClientRect().top <= pad + 0.5);
    };
    check();
    box.addEventListener("scroll", check, { passive: true });
    return () => box.removeEventListener("scroll", check);
  }, [el]);
  return [setEl, stuck];
}

/** Hands the node on to the caller's own ref, whichever kind it is. */
function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node);
  else if (ref) (ref as { current: T | null }).current = node;
}

/**
 * On a phone the status bar belongs to iOS, so a sheet's dimmed backdrop can't reach it and it stays white.
 * While a sheet is open, the page's theme-color takes the colour the backdrop gives white, so the bar dims too.
 * Opened from the home screen, iOS ignores theme-color and paints its fade under the status bar (WebKit bug
 * 301994) from the page's own background instead, so there the page's background takes that colour as well.
 * Nothing shows that background but the fade: the screen covers it everywhere else.
 */
export function useStatusBarTint(on: boolean, color: string) {
  useEffect(() => {
    if (!on) return;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const before = meta?.content;
    if (meta) meta.content = color;
    const home = window.matchMedia("(display-mode: standalone)").matches;
    const grounds = home ? [document.documentElement, document.body] : [];
    const was = grounds.map((g) => g.style.backgroundColor);
    grounds.forEach((g) => { g.style.backgroundColor = color; });
    return () => {
      if (meta && before !== undefined) meta.content = before;
      grounds.forEach((g, i) => { g.style.backgroundColor = was[i]; });
    };
  }, [on, color]);
}

/** White under the sheet backdrop (black at 40%). */
export const DIMMED_WHITE = "#999999";
