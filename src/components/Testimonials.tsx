import React, { useRef } from "react";
import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";
import { CLIENT_REVIEWS } from "@/clientReviews";
import { GOOGLE_MAPS_URL, HOMESTARS_PROFILE_URL } from "@/reviewLinks";

const sourceUrls = { Google: GOOGLE_MAPS_URL, HomeStars: `${HOMESTARS_PROFILE_URL}/reviews` };

export const Testimonials: React.FC = () => {
  const carouselRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="space-y-16">
      <section>
        <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-12 text-center">What Our Clients <span className="accent">Say</span></h2>
        <div className="relative max-w-6xl mx-auto">
          <button
            type="button"
            aria-label="Previous testimonials"
            onClick={() => carouselRef.current?.scrollBy({ left: -360, behavior: "smooth" })}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 border px-3 py-2 shadow hover:bg-background"
          >
            ‹
          </button>
          <div
            ref={carouselRef}
            className="flex gap-6 overflow-x-auto scroll-smooth no-scrollbar px-10"
            style={{ scrollSnapType: "x mandatory" }}
          >
            {CLIENT_REVIEWS.map((review) => (
              <div key={`${review.source}-${review.name}`} className="w-[min(320px,100%)] shrink-0 snap-start scroll-ml-10">
                <Card className="p-6 h-full flex flex-col">
                  <div className="flex items-center gap-1 mb-3" role="img" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < review.rating ? "text-primary fill-primary" : "text-muted-foreground"}`}
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-4">“{review.comment}”</p>
                  <div className="mt-auto">
                    <div className="font-semibold">{review.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {review.date} ·{" "}
                      <a
                        href={sourceUrls[review.source]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline"
                      >
                        {review.source} review
                      </a>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next testimonials"
            onClick={() => carouselRef.current?.scrollBy({ left: 360, behavior: "smooth" })}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 border px-3 py-2 shadow hover:bg-background"
          >
            ›
          </button>
        </div>
      </section>


    </div>
  );
};

export default Testimonials;


