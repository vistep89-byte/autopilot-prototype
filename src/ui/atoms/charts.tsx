import { useId } from "react";

/**
 * Small result line for list cards, drawn like the big chart on the Autopilot page:
 * a smooth line from a dashed zero to the right edge, green with a soft fill above it, red below.
 */
export function Sparkline({ values, width = 96, height = 36 }: { values: number[]; width?: number; height?: number }) {
  const uid = useId().replace(/:/g, "");
  if (values.length < 2) return <svg width={width} height={height} aria-hidden />;
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const pad = 3;
  const x = (i: number) => (i / (values.length - 1)) * width;
  const y = (v: number) => height - pad - ((v - min) / (max - min || 1)) * (height - 2 * pad);
  const pts = values.map((v, i) => [x(i), y(v)] as const);
  // Catmull-Rom through every point, as cubic curves: smooth, and still passes through each value.
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  const y0 = y(0);
  const last = pts[pts.length - 1];
  const area = `${d}L${last[0].toFixed(1)},${y0.toFixed(1)}L0,${y0.toFixed(1)}Z`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible" aria-hidden>
      <defs>
        <clipPath id={`su${uid}`}><rect x="-2" y="-2" width={width + 4} height={y0 + 2} /></clipPath>
        <clipPath id={`sd${uid}`}><rect x="-2" y={y0} width={width + 4} height={height - y0 + 2} /></clipPath>
        <linearGradient id={`sg${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ap-success)" stopOpacity=".22" />
          <stop offset="1" stopColor="var(--ap-success)" stopOpacity=".02" />
        </linearGradient>
        <linearGradient id={`sr${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--ap-loss)" stopOpacity=".22" />
          <stop offset="1" stopColor="var(--ap-loss)" stopOpacity=".02" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg${uid})`} clipPath={`url(#su${uid})`} />
      <path d={area} fill={`url(#sr${uid})`} clipPath={`url(#sd${uid})`} />
      <line x1="0" x2={width} y1={y0} y2={y0} stroke="var(--ap-text-muted)" strokeOpacity=".5" strokeDasharray="2 3" />
      <path d={d} fill="none" stroke="var(--ap-success)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" clipPath={`url(#su${uid})`} />
      <path d={d} fill="none" stroke="var(--ap-loss)" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" clipPath={`url(#sd${uid})`} />
    </svg>
  );
}
