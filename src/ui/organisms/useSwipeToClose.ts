"use client";
import { useEffect, useRef, type RefObject } from "react";

const EASE = "cubic-bezier(.32,.72,0,1)"; // the iOS sheet curve, as the sheet comes in

/**
 * Pull a bottom sheet down to close it, as on iOS. While the finger is down the sheet follows it 1:1
 * and the backdrop fades with it; on release it closes if pulled past a third of its height or flicked,
 * and springs back otherwise. The grabber strip ([data-sheet-handle]) always drags; the rest of the sheet
 * drags only from the top of its scroll and only downwards, so scrolling the list still scrolls.
 * Writes transform and opacity straight onto the elements: no React state per move.
 */
export function useSwipeToClose(
  open: boolean,
  panelRef: RefObject<HTMLElement | null>,
  shadeRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);

  useEffect(() => {
    const el = panelRef.current;
    if (!open || !el) return;
    let tracking = false, dragging = false, handle = false;
    let startY = 0, lastY = 0, lastT = 0, speed = 0;

    const place = (dy: number) => {
      el.style.transform = dy > 0 ? `translateY(${dy}px)` : "";
      const shade = shadeRef.current;
      if (shade) shade.style.opacity = String(1 - Math.min(1, dy / el.offsetHeight));
    };
    const glide = (ms: number) => {
      el.style.transition = ms ? `transform ${ms}ms ${EASE}` : "none";
      const shade = shadeRef.current;
      if (shade) shade.style.transition = ms ? `opacity ${ms}ms ${EASE}` : "none";
    };

    const start = (y: number, target: EventTarget | null) => {
      tracking = true;
      dragging = false;
      handle = !!(target as Element | null)?.closest?.("[data-sheet-handle]");
      startY = lastY = y;
      lastT = performance.now();
      speed = 0;
    };
    const move = (y: number, e: Event) => {
      if (!tracking) return;
      if (!dragging) {
        const dy = y - startY;
        if (Math.abs(dy) < 4) return;
        // Up, or down inside a list that is scrolled: that's a scroll, not a drag.
        if (dy < 0 || (!handle && el.scrollTop > 0)) { tracking = false; return; }
        dragging = true;
        startY = y;
        glide(0);
      }
      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      speed = (y - lastY) / Math.max(1, now - lastT);
      lastY = y;
      lastT = now;
      place(Math.max(0, y - startY));
    };
    const end = () => {
      if (!tracking) return;
      tracking = false;
      if (!dragging) return;
      dragging = false;
      const dy = Math.max(0, lastY - startY);
      const flick = performance.now() - lastT < 100 && speed > 0.5;
      if (dy > el.offsetHeight / 3 || (flick && dy > 16)) {
        glide(220);
        place(el.offsetHeight);
        window.setTimeout(() => close.current(), 220);
      } else {
        glide(300);
        place(0);
      }
    };

    const onTouchStart = (e: TouchEvent) => start(e.touches[0].clientY, e.target);
    const onTouchMove = (e: TouchEvent) => move(e.touches[0].clientY, e);
    // A mouse takes the grabber only (for trying it on a computer).
    const onMouseDown = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.("[data-sheet-handle]")) return;
      start(e.clientY, e.target);
      e.preventDefault();
    };
    const onMouseMove = (e: MouseEvent) => move(e.clientY, e);

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", end);
    el.addEventListener("touchcancel", end);
    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", end);
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", end);
    };
  }, [open, panelRef, shadeRef]);
}
