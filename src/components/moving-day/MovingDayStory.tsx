// Scroll-driven moving day story that opens the home page. The text for every
// chapter is real HTML (good for SEO and screen readers); behind it sits either
// the 3D scene or a light photo version, chosen per device.
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import StoryFallback from "./StoryFallback";
import { QUOTE_ANCHOR, canRun3D, chapterAt, chapters, clamp01 } from "./story";

const MovingDayScene = lazy(() => import("./MovingDayScene"));


const scrollToQuote = () =>
  document.getElementById(QUOTE_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });

const MovingDayStory = () => {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const invalidate = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(0);
  const [fallbackProgress, setFallbackProgress] = useState(0);
  const [use3D, setUse3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const use3DRef = useRef(false);
  const onSceneReady = useCallback(() => setSceneReady(true), []);

  useEffect(() => {
    const ok = canRun3D();
    use3DRef.current = ok;
    setUse3D(ok);
  }, []);

  const registerInvalidate = useCallback((fn: () => void) => {
    invalidate.current = fn;
    fn();
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = section.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const p = clamp01(-rect.top / Math.max(1, total));
      if (p === progress.current) return;
      progress.current = p;
      invalidate.current?.();
      // CSS variables drive the timeline and word-by-word text without React
      const c = chapters[chapterAt(p)];
      stage.current?.style.setProperty("--p", p.toFixed(4));
      stage.current?.style.setProperty("--cp", clamp01((p - c.start) / (c.end - c.start)).toFixed(3));
      // React only re-renders when the chapter changes; the 3D scene reads
      // progress directly, so scrolling never re-renders the canvas.
      setActive(chapterAt(p));
      if (!use3DRef.current) setFallbackProgress(Math.round(p * 100) / 100);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={section}
      data-no-reveal
      aria-label="A moving day with Moving United"
      className="relative h-[520vh] md:h-[640vh] bg-paper"
    >
      <div ref={stage} className="sticky top-0 h-screen w-full overflow-hidden">
        {/* background: photo version first, 3D fades in on top once ready */}
        {!sceneReady && <StoryFallback active={active} progress={fallbackProgress} />}
        {use3D && (
          <div
            className="absolute inset-0 transition-opacity duration-1000"
            style={{ opacity: sceneReady ? 1 : 0 }}
          >
            <Suspense fallback={null}>
              <MovingDayScene
                progress={progress}
                registerInvalidate={registerInvalidate}
                onReady={onSceneReady}
              />
            </Suspense>
          </div>
        )}

        {/* chapter text */}
        {/* paper wash behind the text, like a page of a storybook */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[52%] bg-gradient-to-t md:bg-gradient-to-r from-[#f6f1e8] via-[#f6f1e8]/85 to-transparent dark:from-background dark:via-background/85"
        />

        {/* chapter text */}
        <div className="pointer-events-none absolute inset-0 container mx-auto px-4 flex items-end md:items-center pb-40 md:pb-0">
          {chapters.map((c, i) => {
            const shown = i === active;
            const words = c.title.split(" ");
            const bodyWords = c.body.split(" ");
            return (
              <div
                key={c.id}
                aria-hidden={!shown}
                className={`absolute left-4 right-4 md:left-10 md:right-auto md:max-w-xl transition-all duration-700 motion-reduce:transition-none ${
                  shown ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-8"
                }`}
              >
                <p className="label-mono mb-5 flex items-center gap-3">
                  <span>({String(i + 1).padStart(2, "0")})</span>
                  <span className="h-px w-10 bg-foreground/30" />
                  <span>{c.eyebrow}</span>
                </p>
                <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] text-foreground mb-6">
                  {words.slice(0, -1).join(" ")} <span className="accent">{words[words.length - 1]}</span>
                </h2>
                {/* body text lights up word by word as you scroll */}
                <p className="text-lg md:text-xl leading-relaxed text-foreground mb-8 max-w-md">
                  {bodyWords.map((w, k) => (
                    <span
                      key={k}
                      className="transition-opacity duration-300"
                      style={{
                        opacity: `clamp(0.18, calc(var(--cp, 0) * ${bodyWords.length * 2.2} - ${k}), 1)`,
                      }}
                    >
                      {w}{" "}
                    </span>
                  ))}
                </p>
                {(c.id === "intro" || c.id === "quote") && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button size="lg" onClick={scrollToQuote} tabIndex={shown ? 0 : -1}>
                      Get Free Quote
                    </Button>
                    {c.id === "intro" ? (
                      <Button size="lg" variant="outline" asChild tabIndex={shown ? 0 : -1} className="bg-transparent">
                        <Link to="/services">Our Services</Link>
                      </Button>
                    ) : (
                      <Button size="lg" variant="outline" asChild tabIndex={shown ? 0 : -1} className="bg-transparent">
                        <a href="tel:4375058275">
                          <Phone className="mr-2 h-4 w-4" /> 437-505-8275
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* the day as a timeline: fills as you scroll */}
        <div className="absolute bottom-6 left-0 right-0 container mx-auto px-4">
          <div className="flex items-end gap-6">
            <button
              type="button"
              onClick={scrollToQuote}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-secondary transition-colors"
            >
              Skip to quote <ArrowDown className="h-4 w-4" />
            </button>
            <ol className="relative flex-1 hidden sm:flex justify-between pt-4" aria-label="Moving day timeline">
              <span aria-hidden="true" className="absolute top-0 left-0 right-0 h-px bg-foreground/20" />
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 h-px w-full origin-left bg-secondary shadow-[0_0_10px_rgba(31,107,103,0.6)]"
                style={{ transform: "scaleX(var(--p, 0))" }}
              />
              {chapters.map((c, i) => (
                <li
                  key={c.id}
                  className={`font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    i <= active ? "text-foreground" : "text-foreground/40"
                  }`}
                >
                  {["Start", "07:00", "09:30", "11:00", "13:00", "You"][i]}
                </li>
              ))}
            </ol>

          </div>
        </div>
      </div>
    </section>
  );
};

export default MovingDayStory;
