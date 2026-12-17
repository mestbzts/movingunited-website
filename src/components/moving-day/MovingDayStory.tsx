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
      aria-label="A moving day with Moving United"
      className="relative h-[520vh] md:h-[640vh] bg-primary"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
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
        <div className="pointer-events-none absolute inset-0 container mx-auto px-4 flex items-end md:items-center pb-36 md:pb-0">
          {chapters.map((c, i) => {
            const shown = i === active;
            return (
              <div
                key={c.id}
                aria-hidden={!shown}
                className={`absolute left-4 right-4 md:left-8 md:right-auto md:max-w-lg transition-all duration-500 motion-reduce:transition-none ${
                  shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                } ${shown ? "pointer-events-auto" : ""}`}
              >
                <div className="rounded-2xl bg-white/95 dark:bg-background/95 shadow-xl p-6 md:p-8">
                  <p className="text-sm font-semibold uppercase tracking-wide text-secondary mb-2">
                    {c.eyebrow}
                  </p>
                  <h2 className="text-3xl md:text-5xl font-extrabold leading-tight text-primary mb-4">
                    {c.title}
                  </h2>
                  <p className="text-lg text-muted-foreground mb-6">{c.body}</p>
                  {(c.id === "intro" || c.id === "quote") && (
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button size="lg" onClick={scrollToQuote} tabIndex={shown ? 0 : -1}>
                        Get Free Quote
                      </Button>
                      {c.id === "intro" ? (
                        <Button size="lg" variant="outline" asChild tabIndex={shown ? 0 : -1}>
                          <Link to="/services">Our Services</Link>
                        </Button>
                      ) : (
                        <Button size="lg" variant="outline" asChild tabIndex={shown ? 0 : -1}>
                          <a href="tel:4375058275">
                            <Phone className="mr-2 h-4 w-4" /> 437-505-8275
                          </a>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* progress dots and skip link */}
        <div className="absolute bottom-6 left-0 right-0 container mx-auto px-4 flex items-center gap-4">
          <ol className="hidden sm:flex gap-2" aria-label="Moving day chapters">
            {chapters.map((c, i) => (
              <li
                key={c.id}
                className={`h-2 rounded-full transition-all ${
                  i === active ? "w-8 bg-white" : "w-2 bg-white/50"
                }`}
              >
                <span className="sr-only">{c.eyebrow}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={scrollToQuote}
            className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-primary shadow hover:bg-white"
          >
            Skip to quote <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default MovingDayStory;
