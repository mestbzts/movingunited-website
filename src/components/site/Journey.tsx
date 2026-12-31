// Desktop: one road down the whole page, part of the page itself. It starts as
// the hero's road, runs down the margins and crosses between sections. The
// truck lays it as you scroll and picks up the pieces of the logo on the way.
import { useEffect, useMemo, useRef, useState } from "react";
import { MARK } from "./mark";
import { clamp, pickups, reducedMotion, useEasedScroll } from "./scroll";

/* ---- Where the page's coloured bands start and end ---- */
type Band = { top: number; bottom: number; bg: string; navy: boolean };
type Page = { w: number; vh: number; h: number; hero: boolean; arrival: boolean; bands: Band[] };

const readPage = (): Page => {
  const paper = getComputedStyle(document.body).backgroundColor;
  const bands: Band[] = [];
  document.querySelectorAll<HTMLElement>("main section, .so-arrive, .mu-foot").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width < window.innerWidth * 0.9 || !r.height || el.parentElement?.closest("section")) return;
    let bg = getComputedStyle(el).backgroundColor;
    if (bg === "transparent" || bg === "rgba(0, 0, 0, 0)") bg = paper;
    bands.push({ top: Math.round(r.top + window.scrollY), bottom: Math.round(r.bottom + window.scrollY), bg, navy: el.matches(".mu-navy, .mu-foot") });
  });
  return {
    w: document.documentElement.clientWidth,
    vh: window.innerHeight,
    // the app's own height: the road must not hold the page open when it shrinks
    h: document.getElementById("root")?.offsetHeight ?? document.body.offsetHeight,
    hero: !!document.querySelector(".mu-hero"),
    arrival: !!document.querySelector(".so-arrive"),
    bands,
  };
};

const usePage = () => {
  const [page, setPage] = useState<Page | null>(null);
  useEffect(() => {
    let last = "";
    const read = () => {
      const next = readPage();
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        setPage(next);
      }
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(document.body);
    // band colours change with the theme, once its transition is done
    const theme = new MutationObserver(() => setTimeout(read, 350));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", read);
    return () => {
      ro.disconnect();
      theme.disconnect();
      window.removeEventListener("resize", read);
    };
  }, []);
  return page;
};

/* ---- The route ---- */
// at: the scroll position that brings the truck here. grow: truck size, bigger on the open crossings
type Pt = { x: number; y: number; at: number; grow: number; s: number };

const layRoad = ({ w, vh, h, hero, arrival, bands }: Page) => {
  const side = clamp((w - 1280) / 4 + 12, 30, 90);
  const right = w - side;
  const left = side;
  const pts: Pt[] = [];
  const add = (x: number, y: number, at: number, grow = 1) => {
    const p = pts[pts.length - 1];
    pts.push({ x, y, at: p ? Math.max(p.at + 0.01, at) : at, grow, s: p ? p.s + Math.hypot(x - p.x, y - p.y) : 0 });
  };
  const atFor = (y: number) => y - vh * (0.42 + 0.2 * clamp(y / h, 0, 1));

  const down = (x: number, y0: number, y1: number, a0: number, a1: number) => {
    const waves = Math.max(1, Math.round((y1 - y0) / 330));
    const n = Math.max(8, Math.round((y1 - y0) / 16));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      add(x + Math.sin(t * waves * Math.PI) * side * 0.12 * Math.sin(t * Math.PI) ** 0.3, y0 + (y1 - y0) * t, a0 + (a1 - a0) * t);
    }
  };
  const curve = (p: [number, number][], a0: number, a1: number, swell = 0) => {
    for (let i = 1; i <= 84; i++) {
      const t = i / 84;
      const u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      add(k.reduce((s, c, j) => s + c * p[j][0], 0), k.reduce((s, c, j) => s + c * p[j][1], 0), a0 + (a1 - a0) * t, 1 + swell * Math.sin(t * Math.PI));
    }
  };

  let y: number;
  let at: number;
  if (hero && bands.length) {
    // along the bottom of the hero, then round the corner
    const base = bands[0].bottom - 56;
    const turn = right - 190;
    for (let i = 0; i <= 96; i++) {
      const t = i / 96;
      add(-90 + (turn + 90) * t, base + Math.sin(t * Math.PI * 3 + 0.6) * 15 * (1 - t ** 6), (-0.14 + 0.44 * t) * vh, 1.5 - 0.5 * t ** 4);
    }
    y = base + 170;
    at = 0.52 * vh;
    curve([[turn, base], [turn + 120, base], [right, base + 40], [right, y]], 0.3 * vh, at);
  } else {
    y = 40;
    at = -60;
    add(right, y, at);
  }

  // cross the page where two bands meet
  const stop = bands[bands.length - (arrival ? 2 : 1)];
  const end = arrival ? stop.top : stop ? Math.min(stop.top + 250, h - 120) : h - 160;
  const seams: number[] = [];
  if (hero) {
    for (let i = 2; i < bands.length - (arrival ? 2 : 1); i++) {
      const b = bands[i];
      if (b.bg !== bands[i - 1].bg && b.top - (seams[seams.length - 1] ?? y) > 1100 && end - b.top > 700) seams.push(b.top);
    }
    if (seams.length % 2) seams.pop();
  }
  let x = right;
  seams.forEach((s) => {
    const to = x === right ? left : right;
    const c = atFor(s);
    down(x, y, s - 110, at, c - 230);
    curve([[x, s - 110], [x, s + 30], [to, s - 30], [to, s + 110]], c - 230, c + 230, 0.6);
    x = to;
    y = s + 110;
    at = c + 230;
  });
  if (arrival) {
    // one last sweep off the left edge; the truck drives back in below
    const c = atFor(end);
    down(right, y, end - 110, at, c - 230);
    curve([[right, end - 110], [right, end + 30], [w * 0.4, end + 14], [-90, end + 40]], c - 230, c + 170, 0.6);
  } else {
    down(x, y, end, at, Math.max(1, h - vh));
  }
  return { pts, side, end, x };
};

const pointAt = (pts: Pt[], y: number) => {
  let lo = 1;
  let hi = pts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].at < y) lo = mid + 1;
    else hi = mid;
  }
  const a = pts[lo - 1];
  const b = pts[lo];
  const t = clamp((y - a.at) / (b.at - a.at || 1), 0, 1);
  const p = pts[Math.max(0, lo - 3)];
  const q = pts[Math.min(pts.length - 1, lo + 2)];
  const mix = (m: number, n: number) => m + (n - m) * t;
  return { x: mix(a.x, b.x), y: mix(a.y, b.y), s: mix(a.s, b.s), grow: mix(a.grow, b.grow), deg: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI - 90 };
};

const Piece = ({ i }: { i: number }) => (
  <svg viewBox={MARK[i].view} style={i ? undefined : { padding: 7 }}>
    <path d={MARK[i].d} fill={MARK[i].fill} stroke="#f7f4ed" strokeWidth={i ? 12 : 5} strokeLinejoin="round" paintOrder="stroke" />
  </svg>
);

// a collected piece flies in an arc from the road to the logo in the corner
const fly = (piece: HTMLElement) => {
  const logo = document.querySelector<HTMLElement>(".so-logo");
  if (!logo || reducedMotion() || !piece.animate) return;
  const a = piece.getBoundingClientRect();
  const b = logo.getBoundingClientRect();
  if (a.bottom < 0 || a.top > window.innerHeight) return;
  const el = document.createElement("div");
  el.className = "so-fly";
  el.innerHTML = piece.innerHTML;
  Object.assign(el.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(el);
  const dx = b.left + b.width / 2 - a.left - a.width / 2;
  const dy = b.top + b.height / 2 - a.top - a.height / 2;
  el.animate(
    [
      { transform: "none" },
      { transform: `translate(${dx * 0.35 - 70}px, ${dy * 0.35 - 110}px) scale(2.1) rotate(-14deg)`, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.6)` },
    ],
    { duration: 640, easing: "cubic-bezier(0.45, 0, 0.4, 1)" }
  ).finished.finally(() => el.remove());
};

const STEP = 4; // points per stretch of road
const AHEAD = 230; // how far in front of the truck the road is laid

const Journey = () => {
  const page = usePage();
  const plan = useMemo(() => {
    if (!page || page.w < 1024) return null;
    const road = layRoad(page);
    const { pts } = road;
    const navy = page.bands.filter((b) => b.navy);
    const stretches = [];
    for (let i = 0; i < pts.length - 1; i += STEP) {
      const part = pts.slice(i, i + STEP + 1);
      const top = Math.min(...part.map((p) => p.y)) - 40;
      const bottom = Math.max(...part.map((p) => p.y)) + 40;
      stretches.push({
        s: part[0].s,
        d: "M" + part.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L"),
        navy: navy.some((b) => b.top < bottom && b.bottom > top),
      });
    }
    const pieces = pickups().map((at) => ({ at, ...pointAt(pts, at) }));
    return { ...road, navy, stretches, pieces, line: "M" + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L") };
  }, [page]);

  // the page's own copy of the hero road gives way to this one
  useEffect(() => {
    if (!plan) return;
    document.documentElement.classList.add("js-road");
    return () => document.documentElement.classList.remove("js-road");
  }, [plan]);

  const truck = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);
  const dashes = useRef<(SVGPathElement | null)[]>([]);
  const pieces = useRef<(HTMLDivElement | null)[]>([]);
  const laid = useRef(0);
  const arrived = useRef(false);

  const mark = (i: number, on: boolean) => {
    groups.current[i]?.classList.toggle("is-laid", on);
    dashes.current[i]?.classList.toggle("is-laid", on);
  };

  useEasedScroll(
    (y, dir) => {
      if (!plan || !truck.current || !turn.current) return;
      const p = pointAt(plan.pts, y);
      truck.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.deg}deg) scale(${p.grow})`;
      turn.current.style.transform = `rotate(${dir < 0 ? 180 : 0}deg)`;
      // lay or lift only the stretches whose state changed
      let n = laid.current;
      while (n < plan.stretches.length && plan.stretches[n].s <= p.s + AHEAD) mark(n++, true);
      while (n > 0 && plan.stretches[n - 1].s > p.s + AHEAD) mark(--n, false);
      laid.current = n;
      plan.pieces.forEach(({ at }, i) => {
        const el = pieces.current[i];
        if (!el) return;
        const taken = y >= at;
        if (taken === el.classList.contains("is-taken")) return;
        if (taken && arrived.current) fly(el);
        el.classList.toggle("is-taken", taken);
      });
      arrived.current = true;
    },
    [plan],
    260
  );

  // a new layout draws new stretches, so start counting again
  const lastPlan = useRef(plan);
  if (lastPlan.current !== plan) {
    lastPlan.current = plan;
    laid.current = 0;
    arrived.current = false;
  }
  if (!page || !plan) return null;

  const wide = clamp(plan.side * 0.72, 24, 42);
  return (
    <div aria-hidden="true" className="so-page" style={{ height: page.h }}>
      <svg key={plan.line} width={page.w} height={page.h} fill="none" className="absolute inset-0" style={{ ["--so-wide" as string]: `${wide}px` }}>
        <clipPath id="so-navy">
          {plan.navy.map((b) => <rect key={b.top} y={b.top} width={page.w} height={b.bottom - b.top} />)}
        </clipPath>
        {/* the planned route, still to be laid */}
        <path d={plan.line} stroke="var(--so-plan)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        <path d={plan.line} stroke="rgb(255 255 255 / 0.35)" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" clipPath="url(#so-navy)" />
        {plan.stretches.map(({ d, navy }, i) => (
          <g key={i} ref={(el) => (groups.current[i] = el)}>
            <path d={d} className="so-seg" stroke="var(--so-road)" strokeLinecap="round" />
            {navy && <g clipPath="url(#so-navy)"><path d={d} className="so-seg" stroke="var(--so-road-navy)" strokeLinecap="round" /></g>}
          </g>
        ))}
        {/* on top of every stretch, so rounded ends never cover them */}
        {plan.stretches.map(({ s, d }, i) => (
          <path key={i} ref={(el) => (dashes.current[i] = el)} d={d} className="so-dash" stroke="#f1e6cf" strokeWidth="2" strokeDasharray="14 12" strokeDashoffset={s % 26} />
        ))}
        {!page.arrival && (
          <g transform={`translate(${plan.x - 24} ${plan.end + 44}) scale(.55)`}>
            <path d="M0 42 43.500 0 87 42v92H59V92a15.500 15.500 0 0 0-31 0v42H0z" fill="#fff" />
            <path d="M-24 104h20v30h-20z" fill="var(--so-box)" />
          </g>
        )}
      </svg>
      {plan.pieces.map(({ x, y }, i) => (
        <div key={i} ref={(el) => (pieces.current[i] = el)} className="so-piece" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <div className="so-bob h-full w-full"><Piece i={i} /></div>
        </div>
      ))}
      <div ref={truck} className="absolute left-0 top-0">
        <div ref={turn} className="so-turn">
          <svg width="90" height="120" viewBox="0 0 90 120" className="absolute left-[-45px] top-[20px]">
            <defs><linearGradient id="so-beam" x2="0" y2="1"><stop stopColor="#ffe2a0" stopOpacity=".55" /><stop offset="1" stopColor="#ffe2a0" stopOpacity="0" /></linearGradient></defs>
            <path d="M33 0h8l-2 95H12zM49 0h8l21 95H51z" fill="url(#so-beam)" />
          </svg>
          <img src="/road/truck-top.webp" alt="" className="so-truck absolute max-w-none -translate-x-1/2 -translate-y-1/2" style={{ width: wide * 0.98 }} />
        </div>
      </div>
    </div>
  );
};

export default Journey;
