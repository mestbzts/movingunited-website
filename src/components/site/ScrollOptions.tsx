// Design options for the desktop scroll indicator, for choosing between them:
// add ?scroll=road, ?scroll=lift or ?scroll=stops to any page address.
import { useEffect, useMemo, useRef, useState } from "react";
import { clamp, makeRoute, spriteFor, useTruckMotion, type Pt } from "./scrollMotion";

type Option = "road" | "lift" | "stops";
let chosen: Option | null | undefined;
export const readOption = (): Option | null => {
  if (chosen === undefined) {
    const v = new URLSearchParams(window.location.search).get("scroll");
    chosen = v === "road" || v === "lift" || v === "stops" ? v : null;
  }
  return chosen;
};

const useRailHeight = () => {
  const [h, setH] = useState(() => window.innerHeight - 64);
  useEffect(() => {
    const measure = () => setH(window.innerHeight - 64);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return h;
};

// a straight 0..1 track, for options that only need the scroll progress
const TRACK = makeRoute([{ x: 0, y: 0 }, { x: 0, y: 1000 }]);

/* ---- 1. The hero's road, turned down the side of the page ---- */
const ROAD_W = 112;
const RoadRail = () => {
  const h = useRailHeight();
  const { d, route } = useMemo(() => {
    const pts: Pt[] = [];
    const bends = Math.max(2, Math.round(h / 300));
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      pts.push({ x: ROAD_W / 2 + Math.sin(t * bends * Math.PI) * 20, y: -20 + (h + 40) * t });
    }
    return { d: "M" + pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join("L"), route: makeRoute(pts) };
  }, [h]);
  const truck = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  useTruckMotion(
    route,
    12,
    ({ pt, heading, dir }) => {
      const along = heading - (dir < 0 ? 180 : 0) - 90;
      if (truck.current) truck.current.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) rotate(${along}deg)`;
      if (turn.current) turn.current.style.transform = `rotate(${dir < 0 ? 180 : 0}deg)`;
    },
    [route],
    [60 / (h + 40), 1 - 64 / (h + 40)]
  );
  return (
    <div aria-hidden="true" className="so-rail" style={{ width: ROAD_W }}>
      <svg width={ROAD_W} height={h} className="absolute inset-0" fill="none">
        <path d={d} stroke="var(--so-road)" strokeWidth="38" />
        <path d={d} stroke="#f1e6cf" strokeWidth="2" strokeDasharray="14 12" />
      </svg>
      <div ref={truck} className="absolute left-0 top-0">
        <div ref={turn} className="so-turn">
          <img src="/road/truck-top.webp" alt="" className="absolute so-truck h-[62px] w-auto max-w-none -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  );
};

/* ---- 2. The mover from the film, riding a lift down through a home ---- */
const LIFT_W = 128;
const SHAFT_X = 50;
const CAR_H = 92;
const Mover = () => (
  <svg width="70" height={CAR_H} viewBox="0 0 70 92" fill="none">
    <rect x="1.5" y="1.5" width="67" height="89" rx="8" fill="#fbf6ea" stroke="#0b2a4f" strokeWidth="3" />
    <path d="M3 82h64v5a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="#0b2a4f" />
    <g stroke="#15181d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 61l-4 10 1 10h4M29 61l5 10-1 10h4" />
    </g>
    <path d="M20 40c0-4 3-6 7-6s7 2 7 6l1 22H19z" fill="#1f655f" />
    <circle cx="28" cy="23" r="11.5" fill="#fff" stroke="#15181d" strokeWidth="2" />
    <path d="M16 20c0-8 5-12 12-12s11 4 12 9l7 2c1 2-1 3-3 3H17z" fill="#0b2a4f" />
    <path d="M30 24v3M36 24v3" stroke="#15181d" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M30 30c2 2 4 2 6 0" stroke="#15181d" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="35" y="40" width="26" height="22" rx="1.5" fill="#cf9d63" stroke="#7d5730" strokeWidth="1.5" />
    <path d="M45 40h6v7h-6z" fill="#ecd2a4" />
    <path d="M24 42l3 13 14 3" stroke="#15181d" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
// one simple piece per floor, standing on the floor line (y = 0)
const PIECES = [
  <g key="lamp"><path d="M22 0v-34M15 0h14" stroke="#0b2a4f" strokeWidth="2.5" strokeLinecap="round" /><path d="M14-32h16l-4-14h-8z" fill="#e0a83f" /></g>,
  <g key="sofa"><rect x="6" y="-24" width="34" height="18" rx="5" fill="#1f655f" /><rect x="3" y="-15" width="40" height="12" rx="4" fill="#2c7f77" /><path d="M8-3v3M38-3v3" stroke="#0b2a4f" strokeWidth="2.5" /></g>,
  <g key="plant"><path d="M22-14c-12-4-13-16-11-22 8 3 11 10 11 22zm0 0c0-14 4-22 13-26 2 10-3 21-13 26z" fill="#2c7f77" /><path d="M14-14h16l-3 14H17z" fill="#c9743f" /></g>,
  <g key="table"><path d="M6-20h32M11-20V0M33-20V0" stroke="#7d5730" strokeWidth="3" strokeLinecap="round" /><path d="M18-21h8v-8h-8z" fill="#0b2a4f" /></g>,
  <g key="boxes" stroke="#7d5730" strokeWidth="1.2"><rect x="4" y="-18" width="20" height="17" fill="#cf9d63" /><rect x="25" y="-15" width="17" height="14" fill="#d9ad76" /><rect x="11" y="-33" width="18" height="15" fill="#d9ad76" /></g>,
];
const LiftRail = () => {
  const h = useRailHeight();
  const floors = Math.max(4, Math.round(h / 140));
  const gap = h / floors;
  const car = useRef<HTMLDivElement>(null);
  const cable = useRef<HTMLDivElement>(null);
  useTruckMotion(
    TRACK,
    1,
    ({ p }) => {
      const y = 20 + (h - CAR_H - 28) * p;
      if (car.current) car.current.style.transform = `translate3d(0, ${y}px, 0)`;
      if (cable.current) cable.current.style.transform = `scaleY(${y / h})`;
    },
    [h]
  );
  return (
    <div aria-hidden="true" className="so-rail" style={{ width: LIFT_W }}>
      <svg width={LIFT_W} height={h} className="absolute inset-0" fill="none">
        <rect x={SHAFT_X} width={LIFT_W - SHAFT_X} height={h} fill="var(--so-shaft)" />
        {Array.from({ length: floors }, (_, i) => (
          <g key={i} transform={`translate(0 ${(gap * (i + 1) - 6).toFixed(1)})`}>
            {PIECES[i % PIECES.length]}
            <path d={`M0 1.5H${SHAFT_X}`} stroke="var(--so-road)" strokeWidth="3" />
          </g>
        ))}
        <path d={`M${SHAFT_X} 0V${h}`} stroke="var(--so-road)" strokeWidth="3" />
      </svg>
      <div ref={cable} className="absolute top-0 h-full w-[2px] origin-top" style={{ left: SHAFT_X + 39, background: "var(--so-road)" }} />
      <div ref={car} className="absolute top-0" style={{ left: SHAFT_X + 5 }}><Mover /></div>
    </div>
  );
};

/* ---- 3. A small card with a stop for every section ---- */
const STOP_GAP = 38;
const StopsRail = () => {
  const [stops, setStops] = useState<{ el: HTMLElement; label: string }[]>([]);
  const [active, setActive] = useState(0);
  const truck = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const found: { el: HTMLElement; label: string }[] = [];
    document.querySelectorAll<HTMLElement>("main section").forEach((el) => {
      const label = el.querySelector("h2")?.textContent?.trim();
      if (!found.length) found.push({ el, label: "Top of page" });
      else if (label) found.push({ el, label });
    });
    setStops(found);
  }, []);
  useTruckMotion(
    TRACK,
    1,
    ({ p, dir }) => {
      if (stops.length < 2) return;
      // where the smoothed scroll sits between two stops
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = p * max;
      const tops = stops.map(({ el }, i) => (i ? Math.min(el.getBoundingClientRect().top + window.scrollY - 64, max) : 0));
      let i = 0;
      while (i < tops.length - 2 && tops[i + 1] <= y) i++;
      const at = i + clamp((y - tops[i]) / (tops[i + 1] - tops[i] || 1), 0, 1);
      if (truck.current) truck.current.style.transform = `translate3d(0, ${at * STOP_GAP}px, 0)`;
      if (done.current) done.current.style.transform = `scaleY(${at / (stops.length - 1)})`;
      const src = spriteFor(dir < 0 ? -90 : 90);
      if (img.current && img.current.getAttribute("src") !== src) img.current.setAttribute("src", src);
      setActive(Math.round(at));
    },
    [stops]
  );
  if (stops.length < 2) return null;
  const go = (el: HTMLElement, i: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = i ? el.getBoundingClientRect().top + window.scrollY - 64 : 0;
    window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <nav aria-label="Sections on this page" className="so-stops">
      <div className="relative" style={{ height: (stops.length - 1) * STOP_GAP }}>
        <div className="so-line" />
        <div ref={done} className="so-line so-done" />
        {stops.map(({ el, label }, i) => (
          <button key={i} type="button" className="so-stop" style={{ top: i * STOP_GAP }} aria-current={i === active || undefined} data-past={i <= active || undefined} onClick={() => go(el, i)}>
            <span>{label}</span>
          </button>
        ))}
        <div ref={truck} className="pointer-events-none absolute left-1/2 top-0">
          <img ref={img} src={spriteFor(90)} alt="" className="absolute h-[42px] w-auto max-w-none -translate-x-1/2 -translate-y-1/2" />
        </div>
      </div>
    </nav>
  );
};

export const ScrollOption = ({ option }: { option: Option }) => {
  useEffect(() => {
    document.documentElement.dataset.scroll = option;
    return () => { delete document.documentElement.dataset.scroll; };
  }, [option]);
  if (option === "road") return <RoadRail />;
  if (option === "lift") return <LiftRail />;
  return <StopsRail />;
};
