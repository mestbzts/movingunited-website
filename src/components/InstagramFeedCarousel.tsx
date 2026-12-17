import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Instagram, Play, Layers } from "lucide-react";

type IGPost = {
  id: string;
  caption: string;
  image: string;
  permalink: string;
  type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  timestamp?: string;
};

const PROFILE_URL = "https://www.instagram.com/movingunited.ca/";

const shortCaption = (text: string, max = 110) => {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
};

const formatDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" });
};

const typeLabel = (type?: IGPost["type"]) =>
  type === "VIDEO" ? "Reel" : type === "CAROUSEL_ALBUM" ? "Album" : "Post";

// Shown while loading, and when the feed isn't connected yet.
const Fallback = ({ loading }: { loading: boolean }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-5xl mx-auto" aria-busy={loading}>
    {[0, 1, 2].map((i) => (
      <a
        key={i}
        href={PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`group relative aspect-square rounded-2xl border border-ink/15 bg-paper flex flex-col items-center justify-center gap-3 text-ink overflow-hidden ${
          loading ? "animate-pulse" : ""
        } ${i > 0 ? "hidden sm:flex" : ""}`}
        aria-label="Open Moving United on Instagram"
      >
        <span
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "repeating-linear-gradient(135deg, currentColor 0 1px, transparent 1px 14px)" }}
          aria-hidden
        />
        <Instagram className="h-10 w-10 text-primary relative" />
        <span className="label-mono relative">{loading ? "Loading posts" : "@movingunited.ca"}</span>
        {!loading && (
          <span className="relative font-serif italic text-xl text-secondary group-hover:underline">
            See our latest moves
          </span>
        )}
      </a>
    ))}
  </div>
);

const InstagramFeedCarousel = () => {
  const [posts, setPosts] = useState<IGPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [emblaRef, embla] = useEmblaCarousel({ align: "start", loop: false, dragFree: false });
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetch("/api/instagram")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && Array.isArray(data?.posts)) setPosts(data.posts);
      })
      .catch(() => {})
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const sync = useCallback(() => {
    if (!embla) return;
    setSelected(embla.selectedScrollSnap());
    setSnaps(embla.scrollSnapList());
    setCanPrev(embla.canScrollPrev());
    setCanNext(embla.canScrollNext());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    sync();
    embla.on("select", sync).on("reInit", sync);
    return () => {
      embla.off("select", sync).off("reInit", sync);
    };
  }, [embla, sync, posts.length]);

  if (!posts.length) return <Fallback loading={loading} />;

  const arrow =
    "h-12 w-12 rounded-full border border-ink/20 bg-paper text-primary flex items-center justify-center transition hover:bg-primary hover:text-white disabled:opacity-30 disabled:pointer-events-none";

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="Latest Instagram posts"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") embla?.scrollPrev();
        if (e.key === "ArrowRight") embla?.scrollNext();
      }}
    >
      <div className="overflow-hidden -mx-2 px-2" ref={emblaRef}>
        <ul className="flex gap-4 md:gap-6">
          {posts.map((p, i) => {
            const label = p.caption ? shortCaption(p.caption, 100) : "Instagram post by Moving United";
            return (
              <li
                key={p.id}
                className="min-w-0 shrink-0 grow-0 basis-[82%] sm:basis-[46%] lg:basis-[31.5%]"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${posts.length}`}
              >
                <a
                  href={p.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block h-full rounded-2xl border border-ink/15 bg-paper text-ink overflow-hidden shadow-[0_1px_0_rgba(22,24,29,0.08)] transition hover:-translate-y-1 hover:shadow-[6px_6px_0_hsl(var(--secondary))]"
                  aria-label={label}
                >
                  <div className="relative aspect-square overflow-hidden bg-ink/5">
                    <img
                      src={p.image}
                      alt={label}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    {p.type && p.type !== "IMAGE" && (
                      <span className="absolute top-3 right-3 h-8 w-8 rounded-full bg-ink/70 text-white flex items-center justify-center">
                        {p.type === "VIDEO" ? <Play className="h-4 w-4" /> : <Layers className="h-4 w-4" />}
                      </span>
                    )}
                  </div>
                  <div className="p-4 md:p-5 border-t border-ink/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="label-mono">
                        ({String(i + 1).padStart(2, "0")}) — {typeLabel(p.type)}
                      </span>
                      <span className="label-mono">{formatDate(p.timestamp)}</span>
                    </div>
                    {p.caption && <p className="text-sm leading-relaxed line-clamp-2">{shortCaption(p.caption)}</p>}
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-8 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2" aria-hidden>
          {snaps.map((_, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              onClick={() => embla?.scrollTo(i)}
              className={`h-1.5 rounded-full transition-all ${i === selected ? "w-8 bg-secondary" : "w-3 bg-ink/20"}`}
            />
          ))}
        </div>
        <div className="flex gap-3">
          <button type="button" className={arrow} onClick={() => embla?.scrollPrev()} disabled={!canPrev} aria-label="Previous posts">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button type="button" className={arrow} onClick={() => embla?.scrollNext()} disabled={!canNext} aria-label="Next posts">
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstagramFeedCarousel;
