// Home page hero: the moving day film plays on a floating 3D screen that tilts
// with the mouse (or gently on its own on touch screens), with cardboard boxes
// drifting at different depths around it. As the visitor scrolls, the screen
// tips back and fades into the 3D story below. Pure CSS 3D, so it is light
// enough for phones too.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/moving-united-logo.png";
import { QUOTE_ANCHOR } from "./story";
import Words from "@/components/site/Words";

const scrollToQuote = () =>
  document.getElementById(QUOTE_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });

// Floating boxes: position (% of the stage), depth in px, size in px, spin.
const boxes = [
  { left: "6%", top: "-12%", z: 160, size: 74, spin: -14, delay: "0s" },
  { left: "88%", top: "-4%", z: 220, size: 58, spin: 12, delay: "-2s" },
  { left: "92%", top: "70%", z: 120, size: 86, spin: -8, delay: "-4s" },
  { left: "12%", top: "94%", z: 260, size: 52, spin: 18, delay: "-1s" },
];

const HeroVideo = () => {
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const el = stage.current;
    const sec = section.current;
    if (!el || !sec) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      video.current?.pause();
      return;
    }
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let frame = 0;
    let start = performance.now();

    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const tick = (now: number) => {
      // Touch screens get a slow idle sway instead of mouse tilt.
      if (!finePointer) {
        const t = (now - start) / 1000;
        mx = Math.sin(t * 0.6) * 0.6;
        my = Math.cos(t * 0.45) * 0.4;
      }
      cx += (mx - cx) * 0.08;
      cy += (my - cy) * 0.08;
      const rect = sec.getBoundingClientRect();
      const s = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      el.style.setProperty("--rx", `${8 - cy * 7 + s * 22}deg`);
      el.style.setProperty("--ry", `${-16 + cx * 12}deg`);
      el.style.setProperty("--s", s.toFixed(3));
      frame = requestAnimationFrame(tick);
    };
    // Only animate while the hero is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!frame) {
          start = performance.now();
          frame = requestAnimationFrame(tick);
        }
        video.current?.play().catch(() => undefined);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        video.current?.pause();
      }
    });
    observer.observe(sec);
    if (finePointer) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => undefined);
  };

  return (
    <section
      ref={section}
      data-no-reveal
      className="relative overflow-hidden min-h-[calc(100svh-4rem)] flex items-center bg-background text-foreground"
    >
      {/* perspective floor grid for depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(22,24,29,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(22,24,29,0.12) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          transform: "perspective(500px) rotateX(60deg)",
          transformOrigin: "bottom",
          maskImage: "linear-gradient(to top, black, transparent)",
          WebkitMaskImage: "linear-gradient(to top, black, transparent)",
        }}
      />
      <div className="relative z-10 container mx-auto px-4 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-6 items-center">
        <div className="text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
            <span className="label-mono">(01) — Toronto, York Region and nearby</span>
          </div>
          <h1 className="text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[0.92] mb-6">
            <Words text="Moving United." />
            <span className="accent block">
              <Words text="Your Move, Our Mission" delay={0.15} />
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 word-in" style={{ animationDelay: "0.45s" }}>
            Professional moving services for homes and businesses. Watch a moving day with our crew,
            then follow our truck down the page to your free quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start word-in" style={{ animationDelay: "0.6s" }}>
            <Button size="lg" onClick={scrollToQuote}>
              Get Free Quote
            </Button>
            <Button size="lg" asChild variant="outline" className="bg-transparent">
              <Link to="/services">Our Services</Link>
            </Button>
          </div>
        </div>

        {/* 3D stage */}
        <div className="relative mx-auto w-full max-w-3xl order-first lg:order-none" style={{ perspective: "1400px" }}>
          <div className="motion-safe:animate-[hero-float_7s_ease-in-out_infinite]" style={{ transformStyle: "preserve-3d" }}>
          <div
            ref={stage}
            className="relative"
            style={{
              transformStyle: "preserve-3d",
              transform:
                "rotateX(var(--rx, 8deg)) rotateY(var(--ry, -16deg)) translateZ(calc(var(--s, 0) * -260px))",
              opacity: "calc(1 - var(--s, 0) * 0.9)",
              willChange: "transform",
            }}
          >
            {/* glow under the screen */}
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[2rem] bg-[#e8893c]/25 blur-3xl"
              style={{ transform: "translateZ(-80px)" }}
            />
            {/* the screen */}
            <div
              className="relative rounded-2xl overflow-hidden ring-1 ring-ink/80 border-[6px] border-ink shadow-[0_40px_80px_-20px_rgba(22,24,29,0.55)] bg-black aspect-video"
              style={{ transform: "translateZ(40px)" }}
            >
              <video
                ref={video}
                className="w-full h-full object-cover"
                src="/video/moving-day.mp4"
                poster="/video/moving-day-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="Animated video: Moving United movers pack boxes, load the truck, drive across the city and unload at a new home"
              />
              {/* glossy reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent"
              />
              <button
                type="button"
                onClick={toggleSound}
                aria-label={muted ? "Turn sound on" : "Turn sound off"}
                className="absolute bottom-3 right-3 rounded-full bg-black/55 p-2.5 text-white hover:bg-black/75"
              >
                {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
            </div>
            {/* floating branded boxes at different depths */}
            {boxes.map((b, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="absolute hidden sm:block"
                style={{
                  left: b.left,
                  top: b.top,
                  width: b.size,
                  height: b.size,
                  transform: `translateZ(${b.z}px) rotate(${b.spin}deg)`,
                }}
              >
                <div
                  className="w-full h-full rounded-md bg-[#d3a66b] border-2 border-[#1c1c22] shadow-xl flex items-center justify-center p-1.5 motion-safe:animate-[hero-bob_5s_ease-in-out_infinite]"
                  style={{ animationDelay: b.delay }}
                >
                  <img src={logo} alt="" className="w-full" loading="lazy" />
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroVideo;
