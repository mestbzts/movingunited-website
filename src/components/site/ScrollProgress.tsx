// Thin glowing line down the left edge that fills as you scroll the page.
import { useEffect, useRef } from "react";

const ScrollProgress = () => {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (bar.current) bar.current.style.transform = `scaleY(${p})`;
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
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-3 top-24 bottom-6 z-40 hidden w-px bg-foreground/10 md:block">
      <div
        ref={bar}
        className="h-full w-full origin-top bg-gradient-to-b from-[#e8893c] via-secondary to-secondary shadow-[0_0_12px_2px_rgba(232,137,60,0.45)]"
        style={{ transform: "scaleY(0)" }}
      />
    </div>
  );
};

export default ScrollProgress;
