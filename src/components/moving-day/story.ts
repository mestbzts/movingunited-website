// Shared timeline for the moving day story. Scroll progress runs from 0 to 1
// across the whole story section; each chapter owns a slice of it.

export type Chapter = {
  id: string;
  start: number;
  end: number;
  eyebrow: string;
  title: string;
  body: string;
};

export const chapters: Chapter[] = [
  {
    id: "intro",
    start: 0,
    end: 0.08,
    eyebrow: "Toronto, York Region and nearby",
    title: "Moving United. Your Move, Our Mission",
    body: "Scroll to live a moving day with our crew, from the first box to the last one in your new home.",
  },
  {
    id: "packing",
    start: 0.08,
    end: 0.28,
    eyebrow: "7:00 AM · Packing",
    title: "We pack it like it's ours",
    body: "Our crew arrives with boxes, wrap and tape. Fragile items get extra padding and furniture gets blanket-wrapped.",
  },
  {
    id: "loading",
    start: 0.28,
    end: 0.47,
    eyebrow: "9:30 AM · Loading",
    title: "Heavy lifting is our job",
    body: "Everything is carried out, loaded and strapped down piece by piece, so nothing shifts on the road.",
  },
  {
    id: "drive",
    start: 0.47,
    end: 0.72,
    eyebrow: "11:00 AM · On the road",
    title: "Across the city, fully insured",
    body: "Licensed, insured movers driving your belongings to your new address, with updates along the way.",
  },
  {
    id: "arrival",
    start: 0.72,
    end: 0.9,
    eyebrow: "1:00 PM · Welcome home",
    title: "Every box in the right room",
    body: "We unload, place everything where you want it and reassemble your furniture before we leave.",
  },
  {
    id: "quote",
    start: 0.9,
    end: 1.01,
    eyebrow: "Your turn",
    title: "Your moving day is next",
    body: "Tell us about your move and get a free, no-obligation quote.",
  },
];

export const chapterAt = (p: number) =>
  Math.max(0, chapters.findIndex((c) => p >= c.start && p < c.end));

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// Decide on the client whether this device should get the WebGL scene.
export const canRun3D = () => {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerWidth < 768) return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  // deviceMemory is only exposed by Chromium browsers.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (cores < 4 || memory < 4) return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
};
