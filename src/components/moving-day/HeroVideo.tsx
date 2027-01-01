// Home page hero: headline and actions beside the moving day film, with the
// road running along the bottom on desktop. Styles are the .mu-* rules in
// index.css.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";
import { QUOTE_ANCHOR } from "./story";

const ROAD = "M-20 72C180 72 260 40 460 40s300 40 500 40 240-44 372-44";

const HeroVideo = () => {
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const src = small ? "/video/moving-day-small.mp4" : "/video/moving-day.mp4";
    // With reduced motion the film waits for the visitor, with normal controls.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReducedMotion(true);
      el.preload = "none";
      el.src = src;
      return;
    }
    // Only play while the film is on screen, and only fetch it once the page has loaded.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => undefined);
      else el.pause();
    });
    const start = () => {
      el.src = src;
      observer.observe(el);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      observer.disconnect();
    };
  }, []);

  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    if (!el.muted) el.play().catch(() => undefined);
  };

  return (
    <section className="mu-hero" data-no-reveal>
      <svg className="mu-road" viewBox="0 0 1312 104" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d={ROAD} stroke="var(--mu-road)" strokeWidth="32" vectorEffect="non-scaling-stroke" />
        <path d={ROAD} stroke="var(--mu-dash)" strokeWidth="2" strokeDasharray="14 12" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mu-grid">
        <div className="mu-copy">
          <h1>Moving homes and offices across Toronto and York Region</h1>
          <p className="mu-lede">
            Packing, moving and reassembly by licensed, insured movers, with a free, no‑obligation estimate
          </p>
          <div className="mu-actions">
            <a className="mu-btn mu-btn-primary" href={`#${QUOTE_ANCHOR}`}>Get a free quote</a>
            <Link className="mu-btn mu-btn-quiet" to="/services">Our services</Link>
          </div>
        </div>
        <figure className="mu-film">
          <div className="mu-frame">
            <video
              ref={video}
              poster="/video/moving-day-poster.webp"
              controls={reducedMotion}
              muted
              loop
              playsInline
              preload="metadata"
              width={1280}
              height={720}
              aria-label="Animated video: Moving United movers pack boxes, load the truck, drive across the city and unload at a new home"
            />
            {!reducedMotion && (
              <button className="mu-sound" type="button" aria-label="Sound" aria-pressed={!muted} onClick={toggleSound}>
                {muted ? <VolumeX size={18} strokeWidth={1.5} /> : <Volume2 size={18} strokeWidth={1.5} />}
              </button>
            )}
          </div>
          <figcaption>Your move, our mission</figcaption>
        </figure>
      </div>
    </section>
  );
};

export default HeroVideo;
