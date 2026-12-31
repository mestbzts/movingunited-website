// The back to top button: the logo, put together as the truck collects its
// pieces along the road.
import { useState } from "react";
import { MARK, MARK_BOX } from "./mark";
import { pickups, reducedMotion, useEasedScroll } from "./scroll";

const LogoBuilder = () => {
  const [built, setBuilt] = useState(0);
  const [on, setOn] = useState(false);
  useEasedScroll((y) => {
    const arrival = document.querySelector(".so-arrive")?.getBoundingClientRect();
    // the arrival scene shows the finished logo, so the small one steps aside
    const inScene = !!arrival && arrival.top < window.innerHeight * 0.5 && arrival.bottom > window.innerHeight * 0.6;
    setOn(y > window.innerHeight * 0.25 && !inScene);
    setBuilt(pickups().filter((at) => y >= at).length);
  }, []);
  return (
    <button
      type="button"
      className={`so-logo${on ? " is-on" : ""}`}
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" })}
    >
      <svg viewBox={MARK_BOX} aria-hidden="true">
        {MARK.map(({ d, fill }, i) => (
          <g key={d}>
            <path d={d} fill="hsl(var(--foreground) / 0.1)" />
            {/* waits for the piece to fly over from the road */}
            <path d={d} fill={fill} className={`so-part${i < built ? " is-in" : ""}`} style={{ transitionDelay: i < built ? "560ms" : "0ms" }} />
          </g>
        ))}
      </svg>
    </button>
  );
};

export default LogoBuilder;
