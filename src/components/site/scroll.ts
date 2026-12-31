// Shared by the road, the logo and the arrival scene.
import { useEffect } from "react";

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Calls render with a scroll position that eases towards the real one.
   `lead` starts it that many pixels early, so things can drive in on load. */
export const useEasedScroll = (render: (y: number, dir: number) => void, deps: unknown[], lead = 0) => {
  useEffect(() => {
    const reduce = reducedMotion();
    let y = window.scrollY - (reduce ? 0 : lead);
    let dir = 1;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const diff = window.scrollY - y;
      if (Math.abs(diff) > 1) dir = diff > 0 ? 1 : -1;
      y = reduce || Math.abs(diff) < 0.5 ? window.scrollY : y + diff * 0.12;
      render(y, dir);
      if (y !== window.scrollY) frame = requestAnimationFrame(draw);
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
};

/* The scroll positions where the truck picks up each piece of the logo. */
export const pickups = () => {
  const arrival = document.querySelector<HTMLElement>(".so-arrive");
  const end = arrival
    ? arrival.getBoundingClientRect().top + window.scrollY - window.innerHeight
    : document.documentElement.scrollHeight - window.innerHeight;
  return [0.2, 0.52, 0.84].map((f) => Math.max(1, end * f));
};
