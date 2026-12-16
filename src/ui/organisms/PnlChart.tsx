"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { formatMoney } from "@/domain/money";

export type PnlPoint = { t: number; v: number };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const eur = (n: number) => (Math.abs(n) < 0.005 ? "€0" : formatMoney(n, { sign: true, cents: false }));

/** Date or time, depending on how long the chart spans. */
export function chartTime(t: number, span: number) {
  const d = new Date(t);
  return span < 2 * DAY
    ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/**
 * Result over a period, from a zero line: green above it, red below it.
 * A full € scale on one side, dates (or hours) on round boundaries underneath.
 * Drag across it to read any point; the parent can mirror that point in its big number.
 */
export function PnlChart({
  points: raw,
  stopAt,
  height = 220,
  onScrub,
  axis = "right",
  example,
}: {
  points: PnlPoint[];
  /** The stop level, in € of result (negative). Drawn only when it falls inside the scale. */
  stopAt?: number;
  height?: number;
  onScrub?: (p: PnlPoint | null) => void;
  axis?: "left" | "right";
  /** Before the first trade: the points are a made-up line, drawn in grey with this note over it,
   *  no € scale, no dates and no scrubbing. Only the stop is real. */
  example?: string;
}) {
  const uid = useId().replace(/:/g, "");
  // Even steps in time, like a market chart: a short burst (today's trade on a month view) can't
  // turn into a vertical scratch, and every period reads at the same density.
  const points = resample(raw, 120);
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const W = 390;
  const pad = { t: 22, b: example ? 8 : 30 }; // an example has no dates underneath
  const plotL = 0;
  const plotR = W; // the line runs edge to edge, like the start

  const vs = points.map((p) => p.v);
  // The scale follows the line: it spans what the line reaches (and €0), and only levels inside
  // that span get a label, so there's never a "+€60" the line doesn't come near.
  // An example has no scale of its own, so it is fitted to show the real stop.
  const dMin = Math.min(0, ...vs, example && stopAt !== undefined ? stopAt : 0);
  const dMax = Math.max(0, ...vs);
  const range = dMax - dMin || 10;
  const lo = dMin - range * 0.06;
  const hi = dMax + range * 0.06;
  let ticks: number[] = [];
  for (const parts of [4, 5, 6, 8]) {
    const step = niceStep(range / parts);
    ticks = [];
    for (let v = Math.ceil(dMin / step) * step; v <= dMax + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100);
    if (ticks.length >= 3) break;
  }

  const t0 = points[0]?.t ?? 0;
  const t1 = points.at(-1)?.t ?? 1;
  const x = (t: number) => plotL + ((t - t0) / Math.max(1, t1 - t0)) * (plotR - plotL);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (height - pad.t - pad.b);
  const y0 = y(0);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
  const area = `${line}L${x(t1).toFixed(1)},${y0}L${x(t0).toFixed(1)},${y0}Z`;
  const showStop = stopAt !== undefined && stopAt >= lo;
  const noteY = showStop ? (y(Math.min(...vs)) + y(stopAt!)) / 2 : pad.t + 15;

  const span = t1 - t0;
  const times = timeTicks(t0, t1, (t) => x(t) > plotL + 22 && x(t) < plotR - 22);
  const last = points.at(-1);
  const h = hover !== null ? points[hover] : null;

  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (example) return;
    const r = ref.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    points.forEach((p, i) => { if (Math.abs(x(p.t) - px) < Math.abs(x(points[best].t) - px)) best = i; });
    setHover(best);
    onScrub?.(points[best]);
  };
  const leave = () => { setHover(null); onScrub?.(null); };
  // The € scale sits on the chart, as in TradingView: left side, each label on a white chip.
  const labelX = axis === "right" ? W - 16 : 16;
  const anchor = axis === "right" ? "end" : "start";

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${height}`}
      className="h-auto w-full touch-pan-y select-none"
      role="img"
      aria-label={example ? `${example}${showStop ? ` It stops at ${eur(stopAt!)}.` : ""}` : `Result chart: ${last ? eur(last.v) : "€0"} at the end of the period.`}
      onPointerDown={move}
      onPointerMove={(e) => (e.buttons || e.pointerType === "mouse" ? move(e) : undefined)}
      onPointerUp={leave}
      onPointerLeave={leave}
    >
      <defs>
        <clipPath id={`up${uid}`}><rect x="0" y="0" width={W} height={y0} /></clipPath>
        <clipPath id={`dn${uid}`}><rect x="0" y={y0} width={W} height={height - y0} /></clipPath>
        <linearGradient id={`gu${uid}`} x1="0" y1={y(dMax)} x2="0" y2={y0} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--ap-success)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--ap-success)" stopOpacity=".02" />
        </linearGradient>
        <linearGradient id={`gd${uid}`} x1="0" y1={y0} x2="0" y2={y(dMin)} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--ap-loss)" stopOpacity=".02" />
          <stop offset="1" stopColor="var(--ap-loss)" stopOpacity=".22" />
        </linearGradient>
      </defs>

      {/* Only the zero line is drawn; the other steps are just labels. */}
      <line x1={0} x2={W} y1={y0} y2={y0} stroke="var(--ap-text-muted)" strokeOpacity=".55" strokeDasharray="3 3" />

      {example ? (
        <>
          <path d={area} fill="var(--ap-text-muted)" fillOpacity=".07" />
          <path d={line} fill="none" stroke="var(--ap-text-muted)" strokeOpacity=".45" strokeWidth="2" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <path d={area} fill={`url(#gu${uid})`} clipPath={`url(#up${uid})`} />
          <path d={area} fill={`url(#gd${uid})`} clipPath={`url(#dn${uid})`} />
          <path d={line} fill="none" stroke="var(--ap-success)" strokeWidth="2" strokeLinejoin="round" clipPath={`url(#up${uid})`} />
          <path d={line} fill="none" stroke="var(--ap-loss)" strokeWidth="2" strokeLinejoin="round" clipPath={`url(#dn${uid})`} />
        </>
      )}

      {showStop && (
        <>
          <line x1={plotL} x2={plotR} y1={y(stopAt!)} y2={y(stopAt!)} stroke="var(--ap-primary)" strokeWidth="1" strokeDasharray="5 4" />
          <text x={plotL + 4} y={y(stopAt!) - 5} fontSize="11" fill="var(--ap-primary)">Stops at {eur(stopAt!)}</text>
        </>
      )}

      {example && (
        <g>
          {/* In the empty band between the line and the stop, where it covers nothing. */}
          <rect x={W / 2 - example.length * 3.5 - 12} y={noteY - 13} width={example.length * 7 + 24} height={26} rx={13} fill="#fff" fillOpacity=".92" />
          <text x={W / 2} y={noteY + 4.5} textAnchor="middle" fontSize="13" fill="var(--ap-text-muted)">{example}</text>
        </g>
      )}

      {!example && ticks.map((v) => {
        // Like TradingView: the label sits just above its level, on a soft white chip.
        const w = eur(v).length * 6.1 + 10;
        return (
          <g key={v}>
            <rect x={anchor === "start" ? labelX - 5 : labelX - w + 5} y={y(v) - 19} width={w} height={16} rx={4} fill="#fff" fillOpacity=".8" />
            <text x={labelX} y={y(v) - 7} textAnchor={anchor} fontSize="11" fill="var(--ap-text-muted)" style={{ fontVariantNumeric: "tabular-nums" }}>
              {eur(v)}
            </text>
          </g>
        );
      })}

      {!example && times.map((t) => (
        <text key={t} x={x(t)} y={height - 9} textAnchor="middle" fontSize="11" fill="var(--ap-text-muted)">
          {chartTime(t, span)}
        </text>
      ))}

      {h && (
        <g>
          <line x1={x(h.t)} x2={x(h.t)} y1={pad.t} y2={height - pad.b} stroke="var(--ap-text-strong)" strokeOpacity=".35" strokeWidth="1" />
          <circle cx={x(h.t)} cy={y(h.v)} r="4.5" fill={h.v < 0 ? "var(--ap-loss)" : "var(--ap-success)"} stroke="#fff" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

/** `n` points evenly spaced in time, read off the line between the given points. */
function resample(pts: PnlPoint[], n: number): PnlPoint[] {
  if (pts.length < 3) return pts;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  const out: PnlPoint[] = [];
  let j = 0;
  for (let k = 0; k <= n; k++) {
    const t = t0 + ((t1 - t0) * k) / n;
    while (j < pts.length - 2 && pts[j + 1].t < t) j++;
    const a = pts[j], b = pts[j + 1];
    const f = b.t === a.t ? 1 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
    out.push({ t, v: a.v + (b.v - a.v) * f });
  }
  return out;
}

/** 1, 2, 2.5 or 5 × a power of ten, at least `raw`. */
function niceStep(raw: number) {
  const mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw * 0.999) ?? 10 * mag;
}

/** Hours: round ones, as close to four as the steps allow. Days: four, evenly spread. */
function timeTicks(t0: number, t1: number, fits: (t: number) => boolean): number[] {
  // Two to five days: one label per day, at its midday, so no date shows twice.
  if (t1 - t0 >= 2 * DAY && t1 - t0 < 5 * DAY) {
    const noon = new Date(t0);
    noon.setHours(12, 0, 0, 0);
    const out: number[] = [];
    for (let t = noon.getTime(); t < t1; t += DAY) if (t > t0 && fits(t)) out.push(t);
    if (out.length >= 2) return out;
  }
  // Longer: four labels evenly across the width, each naming the day it falls on.
  if (t1 - t0 >= 2 * DAY) return [0, 1, 2, 3].map((k) => t0 + ((t1 - t0) * (k + 0.5)) / 4);
  const steps = [HOUR, 2 * HOUR, 3 * HOUR, 4 * HOUR, 6 * HOUR, 8 * HOUR, 12 * HOUR];
  const at = (step: number) => {
    const first = new Date(t0);
    first.setHours(Math.ceil((first.getHours() + first.getMinutes() / 60 + 1e-6) / (step / HOUR)) * (step / HOUR), 0, 0, 0);
    const out: number[] = [];
    for (let t = first.getTime(); t < t1; t += step) if (fits(t)) out.push(t);
    return out;
  };
  // Prefer four; between equals, the wider step (fewer crowded labels).
  let best: number[] = [];
  for (const s of steps) {
    const ticks = at(s);
    if (ticks.length > 5) continue;
    if (!best.length || Math.abs(ticks.length - 4) < Math.abs(best.length - 4)) best = ticks;
  }
  return best;
}
