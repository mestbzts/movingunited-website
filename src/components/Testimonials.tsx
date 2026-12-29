import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import ElfsightReviews from "@/components/ElfsightReviews";
import { CLIENT_REVIEWS } from "@/clientReviews";
import { GOOGLE_MAPS_URL, HOMESTARS_PROFILE_URL } from "@/reviewLinks";

const sourceUrls = { Google: GOOGLE_MAPS_URL, HomeStars: `${HOMESTARS_PROFILE_URL}/reviews` };
const external = { target: "_blank", rel: "noopener noreferrer" };

const Testimonials = () => {
  const list = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const sync = () => {
      setAtStart(el.scrollLeft < 4);
      setAtEnd(el.scrollLeft + el.clientWidth > el.scrollWidth - 4);
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (el.clientWidth + 16), behavior: calm ? "auto" : "smooth" });
  };

  return (
    <section className="mu-sec" data-no-reveal>
      <div className="mu-wrap">
        <div className="mu-revhead">
          <h2>What our clients say</h2>
          <div className="mu-arrows">
            <button type="button" aria-label="Previous reviews" disabled={atStart} onClick={() => page(-1)}>
              <ChevronLeft size={18} strokeWidth={1.5} aria-hidden />
            </button>
            <button type="button" aria-label="Next reviews" disabled={atEnd} onClick={() => page(1)}>
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden />
            </button>
          </div>
        </div>
        <ul className="mu-revs" ref={list} tabIndex={0} aria-label="Client reviews">
          {CLIENT_REVIEWS.map((review) => (
            <li key={`${review.source}-${review.name}`}>
              <div className="mu-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
                {Array.from({ length: review.rating }, (_, i) => (
                  <Star key={i} size={16} fill="currentColor" strokeWidth={0} aria-hidden />
                ))}
              </div>
              <blockquote>“{review.comment}”</blockquote>
              <footer>
                <cite>{review.name}</cite>
                {review.date}, <a href={sourceUrls[review.source]} {...external}>{review.source} review</a>
              </footer>
            </li>
          ))}
        </ul>
        <ElfsightReviews />
        <div className="mu-row mu-revlinks">
          <a className="mu-btn mu-btn-quiet" href={GOOGLE_MAPS_URL} {...external}>See us on Google</a>
          <a className="mu-btn mu-btn-quiet" href={HOMESTARS_PROFILE_URL} {...external}>See us on HomeStars</a>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
