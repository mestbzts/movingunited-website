// The site-wide scroll ride: the Moving United truck drives a winding road.
// Scroll down and it drives down the road; scroll back up and it turns
// around and drives back.
//
// Desktop: a window on the right edge looking down on an illustrated road
// map (Buzzy art, downtown at the top, the new home at the bottom). The
// camera follows the truck, and the truck sprite is picked from 8 views
// by the direction it is driving.
// Phones: a short wavy road under the navbar with the same truck.
//
// One rAF loop moves everything with transforms, and only runs while the
// truck is still catching up with the scroll position.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ROAD_POINTS } from "./roadPath";
import { VIEWS, clamp, makeRoute, spriteFor, useTruckMotion, type Pt } from "./scrollMotion";
import { ScrollOption, readOption } from "./ScrollOptions";

const NAVY = "#0a2850";
const PAPER = "#f6f1e8";

const RAIL_W = 128; // must match lg:mr-32 in Layout
const MAP_W = 400; // the road map is drawn at this width (1024x4096 source)
const MAP_H = MAP_W * 4;

// swap the sprite only when the view actually changes
const setSprite = (img: HTMLImageElement | null, deg: number) => {
  if (!img) return;
  const src = spriteFor(deg);
  if (img.getAttribute("src") !== src) img.setAttribute("src", src);
};

/* ------------------------------------------------------------------ */
/*  Desktop: a window onto the road map that follows the truck         */
/* ------------------------------------------------------------------ */
const DesktopRoad = () => {
  const [railH, setRailH] = useState(800);
  useEffect(() => {
    const measure = () => setRailH(window.innerHeight - 64);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const route = useMemo(() => makeRoute(ROAD_POINTS.map(([x, y]) => ({ x: x * MAP_W, y: y * MAP_H }))), []);
  const world = useRef<HTMLDivElement>(null);
  const truck = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useTruckMotion(
    route,
    10,
    ({ p, pt, heading, moving }) => {
      // the truck drifts from the upper part of the window to the lower part,
      // and the map slides under it, keeping the truck in view
      const camX = clamp(RAIL_W / 2 - pt.x, RAIL_W - MAP_W, 0);
      const camY = clamp(railH * (0.3 + 0.4 * p) - pt.y, railH - MAP_H, 0);
      if (world.current) world.current.style.transform = `translate3d(${camX}px, ${camY}px, 0)`;
      const bob = moving ? Math.sin(performance.now() / 60) * 0.8 : 0;
      if (truck.current) truck.current.style.transform = `translate3d(${pt.x}px, ${pt.y + bob}px, 0)`;
      setSprite(img.current, heading);
    },
    [railH],
    // start just past downtown's edge, stop at the new home's driveway
    [0.035, 0.955]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-0 right-0 top-16 z-40 hidden overflow-hidden border-l border-foreground/10 lg:block"
      style={{ width: RAIL_W, background: NAVY }}
    >
      <div ref={world} className="absolute left-0 top-0 will-change-transform" style={{ width: MAP_W, height: MAP_H }}>
        {/* lazy: phones hide this rail, so they never download the map */}
        <img src="/road/road-map.webp" loading="lazy" alt="" width={MAP_W} height={MAP_H} className="block h-full w-full" decoding="async" />
        {/* the truck, anchored at its wheels on the road's centre line */}
        <div ref={truck} className="absolute left-0 top-0">
          <div className="absolute h-2.5 w-10 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/30 blur-[3px]" />
          <img
            ref={img}
            src={spriteFor(90)}
            alt=""
            className="absolute bottom-[-5px] left-0 h-[46px] w-auto max-w-none -translate-x-1/2 drop-shadow-[0_2px_2px_rgba(0,0,0,.25)]"
          />
        </div>
      </div>
      {/* soft vignette so the window reads as a window */}
      <div className="absolute inset-x-0 top-0 h-8" style={{ background: "linear-gradient(rgba(10,40,80,.55), transparent)" }} />
      <div className="absolute inset-x-0 bottom-0 h-8" style={{ background: "linear-gradient(transparent, rgba(10,40,80,.55))" }} />
      <div className="absolute inset-y-0 left-0 w-3" style={{ background: "linear-gradient(90deg, rgba(10,40,80,.35), transparent)" }} />
    </div>
  );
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
  const option = readOption();
  return (
    <>
      {option ? <ScrollOption key={`d${pathname}`} option={option} /> : <DesktopRoad key={`d${pathname}`} />}
      <MobileRoad key={`m${pathname}`} />
    </>
  );
};

export default ScrollRoad;
