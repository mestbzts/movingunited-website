// The end of the road on the home page: the truck drives through and the logo
// rises behind it, one piece at a time. Scrolls with the page while pinned.
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DOOR, MARK, MARK_BOX } from "./mark";
import { clamp, reducedMotion, useEasedScroll } from "./scroll";

const ON_NAVY = ["#f5a623", "#fff", "#35a196"];
const RIGHT = [56 / 232, 155 / 232, 1]; // right edge of each piece within the logo
// height of the road above the bottom of the scene, by how far across we are
const lift = (t: number) => {
  const u = clamp(t / 0.34, 0, 1);
  return 62 + 50 * (u * u * (3 - 2 * u));
};
const ROAD = "M" + Array.from({ length: 61 }, (_, i) => `${i * 24} ${(150 - lift(i / 60)).toFixed(1)}`).join("L");

// the street behind, made of the logo's own house and tower shapes:
// [x, width, height, tower?]
const STREET: [number, number, number, boolean][] = [
  [20, 92, 120, false], [126, 70, 210, true], [214, 104, 134, false], [332, 82, 104, false], [430, 78, 250, true],
  [526, 96, 126, false], [640, 70, 180, true], [728, 108, 142, false], [856, 84, 270, true], [958, 92, 116, false],
  [1066, 74, 200, true], [1156, 104, 136, false], [1278, 72, 236, true], [1364, 92, 122, false],
];
const FLOOR = 300;

const Arrival = () => {
  const outer = useRef<HTMLElement>(null);
  const van = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const street = useRef<SVGSVGElement>(null);
  const [built, setBuilt] = useState(0);
  const [passed, setPassed] = useState(0);
  useEasedScroll((y) => {
    if (!outer.current || !van.current || !mark.current) return;
    const scene = outer.current.firstElementChild as HTMLElement;
    const top = outer.current.offsetTop - 64;
    const run = outer.current.offsetHeight - scene.offsetHeight;
    // drives in just before the scene locks, parks a little before it lets go
    const q = reducedMotion() ? 1 : clamp((y - top + 120) / (run * 0.85 + 120), 0, 1);
    const w = scene.offsetWidth;
    const size = van.current.offsetWidth;
    const m = mark.current;
    const parked = Math.min(m.offsetLeft + m.offsetWidth + w * 0.02, w - size * 0.94);
    const x = -size * 1.1 + (parked + size * 1.1) * q;
    const mid = (x + size / 2) / w;
    const slope = (Math.atan2(lift(mid + 0.02) - lift(mid - 0.02), w * 0.04) * -180) / Math.PI;
    van.current.style.transform = `translate3d(${x}px, ${112 - lift(mid)}px, 0) rotate(${slope}deg)`;
    if (street.current) street.current.style.transform = `translate3d(${(0.5 - q) * w * 0.05}px, 0, 0)`;
    // windows light up as the truck goes by
    setPassed(q >= 1 ? STREET.length : STREET.filter(([left]) => x + size * 0.8 > (left / 1440) * w).length);
    // a piece rises once the truck's cab is past it
    setBuilt(q >= 1 ? 3 : RIGHT.filter((r) => x + size * 0.55 > m.offsetLeft + m.offsetWidth * r).length);
  }, []);
  return (
    <section ref={outer} className="so-arrive mu-navy">
      <div className="so-scene">
        <div className="mu-wrap">
          <h2>Ready when you are</h2>
          <div className="mu-row">
            <Link className="mu-btn mu-btn-light" to="/contact">Get a free quote</Link>
            <a className="mu-btn mu-btn-line" href="tel:+14375058275">(437) 505-8275</a>
          </div>
        </div>
        <svg ref={street} className="so-street" viewBox={`0 0 1440 ${FLOOR}`} preserveAspectRatio="none" aria-hidden="true">
          {STREET.map(([x, w, h, tower], i) => (
            <g key={x} className={i < passed ? "is-lit" : ""}>
              <path d={tower ? `M${x} ${FLOOR}V${FLOOR - h + w * 0.6}L${x + w} ${FLOOR - h}V${FLOOR}z` : `M${x} ${FLOOR}V${FLOOR - h + w * 0.45}L${x + w / 2} ${FLOOR - h}L${x + w} ${FLOOR - h + w * 0.45}V${FLOOR}z`} />
              {(tower ? [0.3, 0.62] : [0.5]).flatMap((c) =>
                Array.from({ length: tower ? Math.floor((h - w * 0.75) / 42) : 1 }, (_, r) => (
                  // a few stay dark, like a real street
                  (i * 5 + r * 3 + (c > 0.4 ? 1 : 0)) % 4 !== 1 && (
                    <rect key={`${c}${r}`} x={x + w * c - 7} y={tower ? FLOOR - h + w * 0.85 + r * 42 : FLOOR - h + w * 0.62} width="14" height="18" rx="2" style={{ transitionDelay: `${r * 90}ms` }} />
                  )
                ))
              )}
            </g>
          ))}
        </svg>
        <svg className="so-ground" viewBox="0 0 1440 150" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d={`${ROAD}V150H0z`} fill="#0b2a4f" />
          <path d={ROAD} stroke="#1d4a7a" strokeWidth="44" vectorEffect="non-scaling-stroke" />
          <path d={ROAD} stroke="#f1e6cf" strokeWidth="2.500" strokeDasharray="18 15" vectorEffect="non-scaling-stroke" />
        </svg>
        <div ref={mark} className="so-mark" aria-hidden="true">
          <svg viewBox={MARK_BOX}>
            <path d={DOOR} className={`so-door${built > 1 ? " is-in" : ""}${built === 3 ? " is-lit" : ""}`} />
            {MARK.map(({ d }, i) => (
              <path key={d} d={d} fill={ON_NAVY[i]} className={`so-part${i < built ? " is-in" : ""}`} />
            ))}
          </svg>
        </div>
        <div ref={van} className="so-van" aria-hidden="true" style={{ transform: "translateX(-120%)" }}>
          <img src="/road/truck-side.webp" alt="" loading="lazy" width={400} height={269} />
        </div>
      </div>
    </section>
  );
};

export default Arrival;
