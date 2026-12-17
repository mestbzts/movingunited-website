// Short animated moving day film shown between the 3D story and the quote form.
// It only downloads and plays once it scrolls into view, muted (visitors can
// turn the sound on with the controls), and never autoplays for reduced motion.
import { useEffect, useRef } from "react";

const MovingDayVideo = () => {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = video.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!reduced) el.play().catch(() => undefined);
        } else if (!el.paused) {
          el.pause();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-16 md:py-20 bg-primary text-white">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-3">Moving day in 18 seconds</h2>
        <p className="text-lg text-white/80 max-w-2xl mx-auto mb-8">
          Packing, loading, the drive and a happy new home. Here's how we do it.
        </p>
        <video
          ref={video}
          className="w-full max-w-5xl mx-auto rounded-2xl shadow-2xl aspect-video bg-black"
          src="/video/moving-day.mp4"
          poster="/video/moving-day-poster.jpg"
          muted
          loop
          playsInline
          controls
          preload="none"
          aria-label="Animated video: Moving United movers pack boxes, load the truck, drive across the city and unload at a new home"
        />
      </div>
    </section>
  );
};

export default MovingDayVideo;
