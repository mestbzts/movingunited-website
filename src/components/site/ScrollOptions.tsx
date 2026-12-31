// Scroll designs under review (see scrollOption.ts). Each one lives inside
// something the site already has, instead of in a strip beside the page.
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Option } from "./scrollOption";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

/* Calls render with a scroll position that eases towards the real one. */
const useEasedScroll = (render: (y: number, dir: number) => void, deps: unknown[]) => {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let y = window.scrollY;
    let dir = 1;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const diff = window.scrollY - y;
      if (Math.abs(diff) > 1) dir = diff > 0 ? 1 : -1;
      y = reduce || Math.abs(diff) < 0.5 ? window.scrollY : y + diff * 0.14;
      render(y, dir);
      if (y !== window.scrollY) frame = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", kick, { passive: true });
    return () => {
      window.removeEventListener("scroll", kick);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

/* ------------------------------------------------------------------ */
/*  Where the page's coloured bands start and end                      */
/* ------------------------------------------------------------------ */
type Band = { top: number; bottom: number; bg: string; navy: boolean };
type Page = { w: number; vh: number; h: number; hero: boolean; bands: Band[] };

const readPage = (): Page => {
  const paper = getComputedStyle(document.body).backgroundColor;
  const bands: Band[] = [];
  document.querySelectorAll<HTMLElement>("main section, .mu-foot").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width < window.innerWidth * 0.9 || el.parentElement?.closest("section")) return;
    let bg = getComputedStyle(el).backgroundColor;
    if (bg === "transparent" || bg === "rgba(0, 0, 0, 0)") bg = paper;
    bands.push({
      top: Math.round(r.top + window.scrollY),
      bottom: Math.round(r.bottom + window.scrollY),
      bg,
      navy: el.matches(".mu-navy, .mu-foot"),
    });
  });
  return {
    w: document.documentElement.clientWidth,
    vh: window.innerHeight,
    // the app's own height: our overlay must not hold the page open when it shrinks
    h: document.getElementById("root")?.offsetHeight ?? document.body.offsetHeight,
    hero: !!document.querySelector(".mu-hero"),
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

/* ------------------------------------------------------------------ */
/*  through: the hero's road carries on down the whole page            */
/* ------------------------------------------------------------------ */
type RoadPt = { x: number; y: number; at: number }; // at: the scroll position that brings the truck here

const layRoad = ({ w, vh, h, hero, bands }: Page) => {
  const max = Math.max(1, h - vh);
  const side = clamp((w - 1280) / 2 / 2 + 12, 30, 90);
  const right = w - side;
  const left = side;
  const pts: RoadPt[] = [];
  const add = (x: number, y: number, at: number) => pts.push({ x, y, at });
  // where on the screen the truck sits: upper part at first, lower part at the end
  const atFor = (y: number) => y - vh * (0.4 + 0.25 * clamp(y / h, 0, 1));
  const foot = bands[bands.length - 1];
  const end = foot ? Math.min(foot.top + 250, h - 120) : h - 160;

  // down the margin, swaying gently
  const down = (x: number, y0: number, y1: number, a0: number, a1: number) => {
    const waves = Math.max(1, Math.round((y1 - y0) / 330));
    const n = Math.max(8, Math.round((y1 - y0) / 14));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      add(x + Math.sin(t * waves * Math.PI) * side * 0.16 * Math.sin(t * Math.PI) ** 0.3, y0 + (y1 - y0) * t, a0 + (a1 - a0) * t);
    }
  };
  const curve = (p: [number, number][], a0: number, a1: number) => {
    for (let i = 1; i <= 70; i++) {
      const t = i / 70;
      const u = 1 - t;
      const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      add(k.reduce((s, c, j) => s + c * p[j][0], 0), k.reduce((s, c, j) => s + c * p[j][1], 0), a0 + (a1 - a0) * t);
    }
  };

  let y: number;
  let at: number;
  if (hero && bands.length) {
    // along the bottom of the hero, then round the corner
    const base = bands[0].bottom - 56;
    const turn = right - 190;
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const x = -40 + (turn + 40) * t;
      add(x, base + Math.sin(t * Math.PI * 3 + 0.6) * 15 * (1 - t ** 6), -0.12 * vh + 0.42 * vh * t);
    }
    y = base + 170;
    at = 0.52 * vh;
    curve([[turn, base], [turn + 120, base], [right, base + 40], [right, y]], 0.3 * vh, at);
  } else {
    y = 64;
    at = 0;
    add(right, y, at);
  }

  // cross the page where two bands meet, there and back
  const seams: number[] = [];
  if (hero) {
    for (let i = 2; i < bands.length - 1; i++) {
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
    curve([[x, s - 110], [x, s + 30], [to, s - 30], [to, s + 110]], c - 230, c + 230);
    x = to;
    y = s + 110;
    at = c + 230;
  });
  down(x, y, end, at, max);
  return { pts, side, end, x };
};

const ThroughRoad = () => {
  const page = usePage();
  const road = useMemo(() => (page && page.w >= 1024 ? layRoad(page) : null), [page]);
  const truck = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  useEasedScroll(
    (y, dir) => {
      if (!road || !truck.current || !turn.current) return;
      const { pts } = road;
      let i = 1;
      while (i < pts.length - 1 && pts[i].at < y) i++;
      const a = pts[i - 1];
      const b = pts[i];
      const t = clamp((y - a.at) / (b.at - a.at || 1), 0, 1);
      const p = pts[Math.max(0, i - 2)];
      const q = pts[Math.min(pts.length - 1, i + 1)];
      const deg = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI - 90;
      truck.current.style.transform = `translate3d(${a.x + (b.x - a.x) * t}px, ${a.y + (b.y - a.y) * t}px, 0) rotate(${deg}deg)`;
      turn.current.style.transform = `rotate(${dir < 0 ? 180 : 0}deg)`;
    },
    [road]
  );
  if (!page || !road) return null;
  const d = "M" + road.pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L");
  const wide = clamp(road.side * 0.5, 22, 32);
  return (
    <div aria-hidden="true" className="so-page" style={{ height: page.h }}>
      <svg width={page.w} height={page.h} fill="none" className="absolute inset-0">
        <clipPath id="so-navy">
          {page.bands.filter((b) => b.navy).map((b) => <rect key={b.top} y={b.top} width={page.w} height={b.bottom - b.top} />)}
        </clipPath>
        <path d={d} stroke="var(--so-road)" strokeWidth={wide} strokeLinejoin="round" />
        <path d={d} stroke="var(--so-road-navy)" strokeWidth={wide} strokeLinejoin="round" clipPath="url(#so-navy)" />
        <path d={d} stroke="#f1e6cf" strokeWidth="2" strokeDasharray="14 12" />
        {/* the house from the logo, where the road ends */}
        <g transform={`translate(${road.x - 24} ${road.end - 2}) scale(.55)`}>
          <path d="M0 42 43.5 0 87 42v92H59V92a15.500 15.500 0 0 0-31 0v42H0z" fill="#fff" />
          <path d="M-24 104h20v30h-20z" fill="#f5a623" />
        </g>
      </svg>
      <div ref={truck} className="absolute left-0 top-0">
        <div ref={turn} className="so-turn">
          <img src="/road/truck-top.webp" alt="" className="so-truck absolute max-w-none -translate-x-1/2 -translate-y-1/2" style={{ width: wide * 0.94 }} />
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  seams: the hero's road is the line between sections                */
/* ------------------------------------------------------------------ */
const SEAM_H = 104;
const SEAMS = [
  [72, 40, 80, 36], // the hero's own road
  [36, 74, 34, 68],
];
const seamY = (v: number[], t: number) => {
  // the same smooth wave the hero draws, as heights at 0, 1/3, 2/3 and 1
  const i = Math.min(2, Math.floor(t * 3));
  const u = t * 3 - i;
  return v[i] + (v[i + 1] - v[i]) * (u * u * (3 - 2 * u));
};

const Seam = ({ page, y, above, below, first, last, shape }: { page: Page; y: number; above: string; below: string; first: boolean; last: boolean; shape: number[] }) => {
  const truck = useRef<HTMLDivElement>(null);
  const small = page.w < 768;
  const h = small ? 64 : SEAM_H;
  const top = first ? y - h : y - h / 2;
  const at = (t: number) => (seamY(shape, clamp(t, 0, 1)) * h) / SEAM_H;
  useEasedScroll(
    (s) => {
      if (!truck.current) return;
      // cross while the seam travels up the screen; the last one parks in view
      const t = first ? 0.1 + (1.05 * s) / (y - 64) : -0.12 + (last ? 0.98 : 1.24) * clamp((s + page.vh - y) / (last ? page.h - y : page.vh - 64), 0, 1);
      const x = t * page.w;
      const deg = (Math.atan2(at(t + 0.01) - at(t - 0.01), page.w * 0.02) * 180) / Math.PI;
      truck.current.style.transform = `translate3d(${x}px, ${at(t)}px, 0) rotate(${deg}deg)`;
    },
    [page]
  );
  const line = Array.from({ length: 73 }, (_, i) => `${((page.w * i) / 72).toFixed(1)} ${at(i / 72).toFixed(1)}`).join("L");
  return (
    <div className="absolute left-0 overflow-hidden" style={{ top: top - 40, width: page.w, height: h + 40 }}>
      <svg width={page.w} height={h} className="absolute left-0 top-[40px]" fill="none">
        {!first && <path d={`M0 0H${page.w}V${h}H0z`} fill={above} />}
        {!first && <path d={`M${line}V${h}H0z`} fill={below} />}
        <path d={`M${line}`} stroke="var(--so-road)" strokeWidth={small ? 20 : 32} />
        <path d={`M${line}`} stroke="#f1e6cf" strokeWidth="2" strokeDasharray="14 12" />
      </svg>
      <div ref={truck} className="absolute left-0 top-[40px]">
        <img src="/road/truck-side.webp" alt="" className="so-truck absolute bottom-[-5px] w-auto max-w-none -translate-x-1/2" style={{ height: small ? 38 : 58 }} />
      </div>
    </div>
  );
};

const RoadSeams = () => {
  const page = usePage();
  if (!page) return null;
  const { bands, hero } = page;
  const seams: { y: number; i: number }[] = [];
  for (let i = 1; i < bands.length; i++) {
    const first = hero && i === 1;
    const lastY = seams[seams.length - 1]?.y ?? -Infinity;
    if (first || (bands[i].bg !== bands[i - 1].bg && bands[i].top - lastY > 800)) seams.push({ y: bands[i].top, i });
  }
  return (
    <div aria-hidden="true" className="so-page" style={{ height: page.h }}>
      {seams.map(({ y, i }, n) => (
        <Seam key={i} page={page} y={y} above={bands[i - 1].bg} below={bands[i].bg} first={hero && i === 1} last={page.h - y < page.vh} shape={SEAMS[n % 2]} />
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  box: the logo's orange box rides the line under the menu           */
/* ------------------------------------------------------------------ */
const BoxLine = () => {
  const [nav, setNav] = useState<HTMLElement | null>(null);
  const [track, setTrack] = useState({ from: 0, to: 0, size: 12 });
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".mu-nav");
    if (!el) return;
    setNav(el);
    const measure = () => {
      const logo = [...el.querySelectorAll("img")].find((i) => i.offsetWidth)?.getBoundingClientRect();
      const row = el.querySelector(".container")!;
      const pad = parseFloat(getComputedStyle(row).paddingRight);
      const r = row.getBoundingClientRect();
      if (logo) setTrack({ from: logo.left, to: Math.min(r.right - pad + 36, window.innerWidth - 8), size: logo.width * 0.07 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    el.querySelectorAll("img").forEach((i) => ro.observe(i));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEasedScroll(
    (y) => {
      const p = clamp(y / maxScroll(), 0, 1);
      const drop = clamp(y / 90, 0, 1); // leaves the logo first, then sets off
      const x = track.from + (track.to - 30 - track.size - track.from) * p;
      if (box.current) box.current.style.transform = `translate3d(${x}px, ${-8 * (1 - drop)}px, 0)`;
      if (line.current) line.current.style.transform = `translateX(${track.from}px) scaleX(${Math.max(0, x - track.from)})`;
    },
    [nav, track]
  );
  if (!nav) return null;
  return createPortal(
    <div aria-hidden="true" className="so-boxline">
      <div ref={line} className="so-boxline-done" />
      <svg width="22" height="17" viewBox="0 0 22 17" className="so-boxline-home" style={{ left: track.to - 22 }}>
        <path d="M2 17V8l9-8 9 8v9h-6v-5a3 3 0 0 0-6 0v5z" fill="currentColor" />
      </svg>
      <div ref={box} className="so-boxline-box" style={{ width: track.size, height: track.size }} />
    </div>,
    nav
  );
};

/* ------------------------------------------------------------------ */
/*  logo: the back to top button builds the logo as you scroll         */
/* ------------------------------------------------------------------ */
const MARK = [
  { d: "M0 171h56v58H0z", top: 171, fill: "#f5a623" },
  { d: "M68 137 111.500 95 155 137v92h-28v-42a15.500 15.500 0 0 0-31 0v42H68z", top: 95, fill: "var(--so-house)" },
  { d: "M141 58 232 1v228h-64V130l-27-26z", top: 1, fill: "var(--so-tower)" },
];
const LogoButton = () => {
  const fills = useRef<(SVGRectElement | null)[]>([]);
  const [on, setOn] = useState(false);
  useEasedScroll((y) => {
    setOn(y > window.innerHeight * 0.4);
    const p = clamp(y / maxScroll(), 0, 1) * MARK.length;
    MARK.forEach(({ top }, i) => {
      const tall = (229 - top) * clamp(p - i, 0, 1);
      fills.current[i]?.setAttribute("y", String(229 - tall));
      fills.current[i]?.setAttribute("height", String(tall));
    });
  }, []);
  const up = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <button type="button" className={`so-logo${on ? " is-on" : ""}`} aria-label="Back to top" onClick={up}>
      <svg viewBox="-3 -3 238 235" aria-hidden="true">
        {MARK.map(({ d, fill }, i) => (
          <g key={d}>
            <clipPath id={`so-mark-${i}`}><rect ref={(el) => (fills.current[i] = el)} x="-3" y="229" width="240" height="0" /></clipPath>
            <path d={d} fill="hsl(var(--foreground) / 0.1)" />
            <path d={d} fill={fill} clipPath={`url(#so-mark-${i})`} />
          </g>
        ))}
      </svg>
    </button>
  );
};

const ScrollOption = ({ option, strip }: { option: Option; strip: ReactNode }) => {
  useEffect(() => {
    document.documentElement.dataset.scroll = option;
    return () => {
      delete document.documentElement.dataset.scroll;
    };
  }, [option]);
  if (option === "through") return <><ThroughRoad />{strip}</>;
  if (option === "seams") return <RoadSeams />;
  if (option === "box") return <BoxLine />;
  return <LogoButton />;
};

export default ScrollOption;
