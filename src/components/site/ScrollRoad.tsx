// The site-wide scroll ride: a Moving United truck drives a winding road.
// Scroll down and it drives down the road; scroll back up and it turns
// around and drives back. Desktop: a tall road down the right edge that
// slides past like a map. Phones: a short wavy road under the navbar.
//
// Everything is drawn in SVG and moved with transforms from one rAF loop
// that only runs while the truck is still catching up with the scroll.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import logo from "@/assets/moving-united-logo.png";

const NAVY = "#0a2b53";
const TEAL = "#1f615e";
const TEAL_LIGHT = "#7fd4c9";
const PAPER = "#f6f1e8";
const SIGNAL = "#e8893c";

const RAIL_W = 112; // must match lg:mr-28 in Layout
const BEND = 260; // vertical length of one S-bend on the desktop road
const MAX_ROAD = 5200;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const pageProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? clamp01(window.scrollY / max) : 0;
};

// Shortest way from one angle to another, so a U-turn goes the short way round.
const angleLerp = (a: number, b: number, t: number) => {
  const d = ((b - a + 540) % 360) - 180;
  return a + d * t;
};

/* ------------------------------------------------------------------ */
/*  The truck, seen from above. Points "up" (−y) in its own space.     */
/* ------------------------------------------------------------------ */
const TruckTop = ({ scale = 1, brakeRef }: { scale?: number; brakeRef?: React.Ref<SVGGElement> }) => (
  <g transform={`scale(${scale})`}>
    {/* soft shadow */}
    <ellipse cx="3" cy="4" rx="16" ry="34" fill="rgba(10,43,83,.28)" />
    {/* wheels */}
    {[-20, 12, 22].map((y) => (
      <g key={y}>
        <rect x="-15.5" y={y - 4} width="4" height="8" rx="1.5" fill="#14161b" />
        <rect x="11.5" y={y - 4} width="4" height="8" rx="1.5" fill="#14161b" />
      </g>
    ))}
    {/* headlight beams */}
    <path d="M-9 -34 L-16 -62 L-2 -62 Z M9 -34 L2 -62 L16 -62 Z" fill="rgba(255,236,170,.35)" />
    {/* cab */}
    <rect x="-12" y="-34" width="24" height="17" rx="5" fill={NAVY} />
    <rect x="-9.5" y="-31" width="19" height="6" rx="2" fill={TEAL_LIGHT} opacity=".85" />
    <circle cx="-9" cy="-33.4" r="1.6" fill="#fff4c4" />
    <circle cx="9" cy="-33.4" r="1.6" fill="#fff4c4" />
    {/* box: a darker side gives it some depth */}
    <rect x="-13" y="-16" width="27" height="48" rx="3" fill="#c9c2b4" />
    <rect x="-13" y="-17" width="26" height="48" rx="3" fill={PAPER} stroke={NAVY} strokeWidth="1.2" />
    <rect x="-13" y="-17" width="26" height="4" rx="2" fill={TEAL} />
    {/* the real logo on the roof, reading along the truck */}
    <image
      href={logo}
      x="-22"
      y="-6.5"
      width="44"
      height="13"
      transform="rotate(90) translate(7 0)"
      preserveAspectRatio="xMidYMid meet"
    />
    {/* brake lights */}
    <g ref={brakeRef} opacity=".35">
      <rect x="-11" y="29.5" width="5" height="2.4" rx="1" fill="#ff4b3a" />
      <rect x="6" y="29.5" width="5" height="2.4" rx="1" fill="#ff4b3a" />
    </g>
  </g>
);

/* ------------------------------------------------------------------ */
/*  Scenery helpers                                                    */
/* ------------------------------------------------------------------ */
const Tree = ({ x, y, r = 9, alt = false }: { x: number; y: number; r?: number; alt?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx="2" cy="3" r={r} fill="rgba(10,43,83,.14)" />
    <circle r={r} fill={alt ? TEAL_LIGHT : TEAL} />
    <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.45} fill="rgba(255,255,255,.22)" />
  </g>
);

const House = ({ x, y, roof = NAVY, label }: { x: number; y: number; roof?: string; label?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    {/* a pitched roof seen from above: two slopes, a ridge and a chimney */}
    <rect x="-14" y="-12" width="28" height="24" rx="2" fill="rgba(10,43,83,.16)" transform="translate(3 3)" />
    <rect x="-14" y="-12" width="14" height="24" rx="2" fill={roof} />
    <rect x="0" y="-12" width="14" height="24" rx="2" fill={roof} />
    <rect x="0" y="-12" width="14" height="24" rx="2" fill="rgba(0,0,0,.28)" />
    <path d="M0 -12 V12" stroke={PAPER} strokeOpacity=".5" strokeWidth="1" />
    <rect x="4" y="-8" width="5" height="5" fill="#c9c2b4" stroke={NAVY} strokeWidth=".8" />
    {label && (
      <text
        y="26"
        textAnchor="middle"
        fontFamily="'JetBrains Mono', ui-monospace, monospace"
        fontSize="7"
        letterSpacing="1.2"
        fill={NAVY}
      >
        {label}
      </text>
    )}
  </g>
);

/* ------------------------------------------------------------------ */
/*  Shared motion: truck follows a path by arc length, eased.          */
/* ------------------------------------------------------------------ */
type Motion = {
  path: React.RefObject<SVGPathElement>;
  truck: React.RefObject<SVGGElement>;
  brake: React.RefObject<SVGGElement>;
  // where the road group sits for a progress value (desktop road slides)
  place?: (p: number, pointY: number) => void;
  baseAngle?: number;
};

const useTruckMotion = ({ path, truck, brake, place, baseAngle = 0 }: Motion, deps: unknown[]) => {
  useEffect(() => {
    const el = path.current;
    if (!el || !truck.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const total = el.getTotalLength();
    let target = pageProgress();
    let p = target;
    let heading = 0; // 0 = driving forward along the road, 180 = turned around
    let angle = 0;
    let lastDir = 1;
    let frame = 0;
    let first = true;

    const draw = () => {
      frame = 0;
      const diff = target - p;
      p = reduce || first ? target : p + diff * 0.12;
      if (Math.abs(diff) < 0.0004) p = target;
      if (Math.abs(diff) > 0.0005) lastDir = diff > 0 ? 1 : -1;
      heading = lastDir > 0 ? 0 : 180;

      const s = p * total;
      const a = el.getPointAtLength(Math.max(0, s - 1));
      const b = el.getPointAtLength(Math.min(total, s + 1));
      const pt = el.getPointAtLength(s);
      const roadAngle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90 + baseAngle;
      const want = roadAngle + heading;
      angle = first || reduce ? want : angleLerp(angle, want, 0.18);
      first = false;

      // a small bounce while the truck is moving
      const moving = Math.abs(diff) > 0.001;
      const wobble = moving ? Math.sin(performance.now() / 45) * 0.6 : 0;
      truck.current?.setAttribute("transform", `translate(${pt.x} ${pt.y + wobble}) rotate(${angle})`);
      // brake lights glow when slowing down or reversing
      brake.current?.setAttribute("opacity", moving && Math.abs(diff) < 0.02 ? "1" : ".35");
      place?.(p, pt.y);

      const settledAngle = Math.abs(((want - angle + 540) % 360) - 180) < 0.5;
      if (p !== target || !settledAngle) frame = requestAnimationFrame(draw);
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

/* ------------------------------------------------------------------ */
/*  Desktop: tall road on the right edge                               */
/* ------------------------------------------------------------------ */
const buildRoad = (height: number) => {
  const bends = Math.max(4, Math.round(height / BEND));
  const L = height / bends;
  const left = 32;
  const right = RAIL_W - 32;
  const top = 70;
  let d = `M ${RAIL_W / 2} ${top - 40} C ${RAIL_W / 2} ${top - 20}, ${left} ${top - 20}, ${left} ${top}`;
  const scenery: { type: "tree" | "house"; x: number; y: number; alt?: boolean }[] = [];
  const signs: { x: number; y: number; n: number }[] = [];
  for (let i = 0; i < bends; i++) {
    const y0 = top + i * L;
    const y1 = y0 + L;
    const x0 = i % 2 === 0 ? left : right;
    const x1 = i % 2 === 0 ? right : left;
    d += ` C ${x0} ${y0 + L * 0.55}, ${x1} ${y1 - L * 0.55}, ${x1} ${y1}`;
    // scenery on the outside of each bend, alternating trees and houses
    const outside = x1 === right ? left - 8 : right + 8;
    if (i % 3 === 1) scenery.push({ type: "house", x: outside, y: y1 - 4 });
    else scenery.push({ type: "tree", x: outside, y: y1 - 10, alt: i % 2 === 0 });
    scenery.push({ type: "tree", x: x1 === right ? right + 18 : left - 18, y: y0 + L * 0.5, alt: i % 2 === 1 });
    signs.push({ x: x1 === right ? left - 12 : right + 12, y: y0 + L * 0.5 + 22, n: i + 1 });
  }
  const end = top + bends * L;
  d += ` C ${bends % 2 === 0 ? left : right} ${end + 20}, ${RAIL_W / 2} ${end + 20}, ${RAIL_W / 2} ${end + 40}`;
  return { d, scenery, signs, start: top - 40, end: end + 40, total: end + 110 };
};

const DesktopRoad = ({ routeKey }: { routeKey: string }) => {
  const [vh, setVh] = useState(900);
  const [docH, setDocH] = useState(4000);
  useEffect(() => {
    const measure = () => {
      setVh(window.innerHeight);
      setDocH(document.documentElement.scrollHeight);
    };
    measure();
    const t = window.setTimeout(measure, 600);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [routeKey]);

  // the road is long enough to feel like a journey, short enough to read
  const roadH = Math.min(MAX_ROAD, Math.max(vh * 2.2, docH * 0.45));
  const road = useMemo(() => buildRoad(roadH), [roadH]);

  const path = useRef<SVGPathElement>(null);
  const truck = useRef<SVGGElement>(null);
  const brake = useRef<SVGGElement>(null);
  const world = useRef<SVGGElement>(null);
  const railH = vh - 64;

  useTruckMotion(
    {
      path,
      truck,
      brake,
      // the truck drifts from near the top of the rail to near the bottom,
      // and the road slides underneath it, like a map following the truck
      place: (p, y) => {
        const screenY = railH * (0.22 + 0.56 * p);
        world.current?.setAttribute("transform", `translate(0 ${screenY - y})`);
      },
    },
    [road, railH]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-0 right-0 top-16 z-40 hidden overflow-hidden border-l border-foreground/10 lg:block"
      style={{ width: RAIL_W, background: `linear-gradient(90deg, #efe8da, ${PAPER} 40%)` }}
    >
      <svg width={RAIL_W} height={railH} className="block">
        <defs>
          <pattern id="mu-grain" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".6" fill="rgba(10,43,83,.08)" />
          </pattern>
        </defs>
        <rect width={RAIL_W} height={railH} fill="url(#mu-grain)" />
        <g ref={world}>
          {/* road: kerb, asphalt, centre line */}
          <path d={road.d} fill="none" stroke={TEAL} strokeOpacity=".4" strokeWidth="32" strokeLinecap="round" />
          <path ref={path} d={road.d} fill="none" stroke={NAVY} strokeWidth="27" strokeLinecap="round" />
          <path d={road.d} fill="none" stroke={PAPER} strokeWidth="1.6" strokeDasharray="7 9" strokeOpacity=".8" />
          {road.scenery.map((s, i) =>
            s.type === "tree" ? (
              <Tree key={i} x={s.x} y={s.y} r={8} alt={s.alt} />
            ) : (
              <g key={i} transform={`translate(${s.x} ${s.y}) scale(.75)`}>
                <House x={0} y={0} roof={i % 2 ? TEAL : NAVY} />
              </g>
            )
          )}
          {road.signs.map((s) => (
            <text
              key={s.n}
              x={s.x}
              y={s.y}
              textAnchor="middle"
              fontFamily="'JetBrains Mono', ui-monospace, monospace"
              fontSize="7"
              fill={NAVY}
              opacity=".55"
            >
              {String(s.n).padStart(2, "0")}
            </text>
          ))}
          <House x={RAIL_W / 2} y={road.start - 34} label="FROM" />
          <House x={RAIL_W / 2} y={road.end + 62} roof={TEAL} label="TO · YOU" />
          <g ref={truck}>
            <TruckTop scale={1} brakeRef={brake} />
          </g>
        </g>
      </svg>
      {/* fades so the road comes in and out of the edges softly */}
      <div className="absolute inset-x-0 top-0 h-10" style={{ background: `linear-gradient(${PAPER}, transparent)` }} />
      <div className="absolute inset-x-0 bottom-0 h-10" style={{ background: `linear-gradient(transparent, ${PAPER})` }} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Phones and tablets: a short wavy road under the navbar             */
/* ------------------------------------------------------------------ */
const MobileRoad = ({ routeKey }: { routeKey: string }) => {
  const [w, setW] = useState(390);
  useEffect(() => {
    const measure = () => setW(window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  const H = 34;
  const d = useMemo(() => {
    const start = 26;
    const end = w - 26;
    const waves = Math.max(3, Math.round((end - start) / 90));
    const L = (end - start) / waves;
    let s = `M ${start} ${H / 2}`;
    for (let i = 0; i < waves; i++) {
      const x0 = start + i * L;
      const up = i % 2 === 0 ? 6 : H - 6;
      s += ` C ${x0 + L * 0.35} ${up}, ${x0 + L * 0.65} ${up}, ${x0 + L} ${H / 2}`;
    }
    return s;
  }, [w]);

  const path = useRef<SVGPathElement>(null);
  const truck = useRef<SVGGElement>(null);
  const brake = useRef<SVGGElement>(null);
  useTruckMotion({ path, truck, brake }, [d, routeKey]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 z-40 border-b border-foreground/10 bg-background/90 lg:hidden"
      style={{ height: H }}
    >
      <svg width={w} height={H} className="block">
        <path ref={path} d={d} fill="none" stroke={NAVY} strokeWidth="10" strokeLinecap="round" />
        <path d={d} fill="none" stroke={PAPER} strokeWidth=".9" strokeDasharray="4 5" />
        {/* old place on the left, the new home on the right */}
        <g transform={`translate(11 ${H / 2}) scale(.42)`}>
          <House x={0} y={0} />
        </g>
        <g transform={`translate(${w - 11} ${H / 2}) scale(.42)`}>
          <House x={0} y={0} roof={TEAL} />
        </g>
        <g ref={truck}>
          <TruckTop scale={0.36} brakeRef={brake} />
        </g>
      </svg>
    </div>
  );
};

const ScrollRoad = () => {
  const { pathname } = useLocation();
  const [mounted, setMounted] = useState(false);
  // client-only: the road depends on the window size and scroll position
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return (
    <>
      <DesktopRoad routeKey={pathname} />
      <MobileRoad routeKey={pathname} />
    </>
  );
};

export default ScrollRoad;
