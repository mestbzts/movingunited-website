// The site-wide scroll ride: the Moving United truck lays a road down the page
// (desktop, Journey.tsx) or drives a short strip under the navbar (phones,
// below), and the logo is put together piece by piece on the way.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Journey from "./Journey";
import LogoBuilder from "./LogoBuilder";

const NAVY = "#0a2850";
const PAPER = "#f6f1e8";

// 8 views of the truck, indexed clockwise from "heading right" in 45° steps
const VIEWS = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"];
const spriteFor = (deg: number) => `/road/truck-${VIEWS[((Math.round(deg / 45) % 8) + 8) % 8]}.webp`;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pageProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
};

/* ------------------------------------------------------------------ */
/*  A polyline you can sample by distance                              */
/* ------------------------------------------------------------------ */
type Pt = { x: number; y: number };
const makeRoute = (pts: Pt[]) => {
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
type Frame = { p: number; pt: Pt; heading: number; moving: boolean };

const useTruckMotion = (
  route: Route,
  look: number,
  render: (f: Frame) => void,
  deps: unknown[]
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
      const s = p * route.total;
      const a = route.at(s - look);
      const b = route.at(s + look);
      // the way the truck faces: along the road, or back up it when reversing
      let heading = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      if (dir < 0) heading += 180;
      render({ p, pt: route.at(s), heading, moving: p !== target });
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

// swap the sprite only when the view actually changes
const setSprite = (img: HTMLImageElement | null, deg: number) => {
  if (!img) return;
  const src = spriteFor(deg);
  if (img.getAttribute("src") !== src) img.setAttribute("src", src);
};

/* ------------------------------------------------------------------ */
/*  Phones and tablets: a short wavy road under the navbar             */
/* ------------------------------------------------------------------ */
const STRIP_H = 40; // must match pt-[40px] in Layout
const MobileRoad = () => {
  const [w, setW] = useState(390);
  useEffect(() => {
    const measure = () => setW(window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const { d, route } = useMemo(() => {
    const start = 30;
    const end = w - 30;
    const waves = Math.max(3, Math.round((end - start) / 100));
    const pts: Pt[] = [];
    for (let i = 0; i <= 200; i++) {
      const t = i / 200;
      pts.push({ x: start + (end - start) * t, y: STRIP_H / 2 + 3 + Math.sin(t * waves * Math.PI) * 7 });
    }
    return { d: "M " + pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" L "), route: makeRoute(pts) };
  }, [w]);

  const truck = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useTruckMotion(
    route,
    4,
    ({ pt, heading }) => {
      if (truck.current) truck.current.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0)`;
      setSprite(img.current, heading);
    },
    [route]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 z-40 overflow-hidden border-b border-foreground/10 bg-background/90 lg:hidden"
      style={{ height: STRIP_H }}
    >
      <svg width={w} height={STRIP_H} className="absolute inset-0 block">
        <path d={d} fill="none" stroke={NAVY} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={PAPER} strokeWidth=".9" strokeDasharray="4 5" />
      </svg>
      <div ref={truck} className="absolute left-0 top-0">
        <img ref={img} src={spriteFor(0)} alt="" className="absolute bottom-[-5px] left-0 h-[30px] w-auto max-w-none -translate-x-1/2" />
      </div>
    </div>
  );
};

const ScrollRoad = () => {
  const { pathname } = useLocation();
  const [mounted, setMounted] = useState(false);
  // client-only: the road depends on the window size and scroll position
  useEffect(() => {
    setMounted(true);
    // warm the cache so a turn never flashes an empty sprite
    VIEWS.forEach((v) => {
      const i = new Image();
      i.src = `/road/truck-${v}.webp`;
    });
  }, []);
  if (!mounted) return null;
  return (
    <>
      <Journey key={`d${pathname}`} />
      <MobileRoad key={`m${pathname}`} />
      <LogoBuilder key={`l${pathname}`} />
    </>
  );
};

export default ScrollRoad;
