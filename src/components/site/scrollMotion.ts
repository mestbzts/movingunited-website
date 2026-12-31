// Scroll position to smooth movement along a route, shared by the scroll indicators.
import { useEffect } from "react";

// 8 views of the truck, indexed clockwise from "heading right" in 45° steps
export const VIEWS = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"];
export const spriteFor = (deg: number) => `/road/truck-${VIEWS[((Math.round(deg / 45) % 8) + 8) % 8]}.webp`;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const pageProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
};

/* ------------------------------------------------------------------ */
/*  A polyline you can sample by distance                              */
/* ------------------------------------------------------------------ */
export type Pt = { x: number; y: number };
export const makeRoute = (pts: Pt[]) => {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = acc[acc.length - 1];
  const at = (s: number): Pt => {
    s = clamp(s, 0, total);
    let i = 1;
    while (i < acc.length - 1 && acc[i] < s) i++;
    const t = (s - acc[i - 1]) / (acc[i] - acc[i - 1] || 1);
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
  };
  return { total, at };
};
type Route = ReturnType<typeof makeRoute>;

/* ------------------------------------------------------------------ */
/*  Shared motion                                                      */
/* ------------------------------------------------------------------ */
type Frame = { p: number; pt: Pt; heading: number; moving: boolean; dir: number };

export const useTruckMotion = (
  route: Route,
  look: number,
  render: (f: Frame) => void,
  deps: unknown[],
  span: [number, number] = [0, 1] // the part of the road the page maps onto
) => {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = pageProgress();
    let p = target;
    let dir = 1;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const diff = target - p;
      p = reduce ? target : p + diff * 0.12;
      if (Math.abs(target - p) < 0.0004) p = target;
      if (Math.abs(diff) > 0.0005) dir = diff > 0 ? 1 : -1;
      const s = (span[0] + (span[1] - span[0]) * p) * route.total;
      const a = route.at(s - look);
      const b = route.at(s + look);
      // the way the truck faces: along the road, or back up it when reversing
      let heading = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      if (dir < 0) heading += 180;
      render({ p, pt: route.at(s), heading, moving: p !== target, dir });
      if (p !== target) frame = requestAnimationFrame(draw);
    };
    const kick = () => {
      target = pageProgress();
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    // pages grow as images load; keep the progress honest
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(kick) : null;
    ro?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      ro?.disconnect();
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};
