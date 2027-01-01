import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import NotFound from "./NotFound";
import { getArea } from "@/areas";
import { getService, services } from "@/services";
import { CLIENT_REVIEWS } from "@/clientReviews";
import { GOOGLE_MAPS_URL, HOMESTARS_PROFILE_URL } from "@/reviewLinks";
import PageHero from "@/components/site/PageHero";

const AreaDetail = () => {
  const { slug } = useParams();
  const area = getArea(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!area) return <NotFound />;

  const review = CLIENT_REVIEWS.find((r) => r.name === area.review);

  return (
    <div className="min-h-screen">
      <PageHero
        title="Movers in"
        accent={area.name}
        actions={
          <>
            <Button size="lg" asChild>
              <Link to="/contact">Get Free Quote</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="tel:+14375058275">Call (437) 505-8275</a>
            </Button>
          </>
        }
      >
        {area.summary}
      </PageHero>

      <section className="py-16 container mx-auto px-4 max-w-4xl">
        <p className="text-lg text-muted-foreground">{area.intro}</p>

        <h2 className="text-3xl font-bold mt-12 mb-6">Planning your {area.name} move</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {area.tips.map((tip) => (
            <Card key={tip.title} className="p-6">
              <h3 className="text-lg font-bold mb-2">{tip.title}</h3>
              <p className="text-muted-foreground">{tip.text}</p>
            </Card>
          ))}
        </div>

        {area.sections?.map((section) => {
          const service = getService(section.service);
          return (
            <div key={section.title}>
              <h2 className="text-3xl font-bold mt-12 mb-4">{section.title}</h2>
              <div className="space-y-4 text-muted-foreground">
                {section.text.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
              {service && (
                <Link to={`/services/${service.slug}`} className="inline-block mt-4 text-primary underline">
                  More about {service.name.toLowerCase()}
                </Link>
              )}
            </div>
          );
        })}

        {review && (
          <>
            <h2 className="text-3xl font-bold mt-12 mb-4">From a client in {area.name}</h2>
            <blockquote className="text-lg text-muted-foreground">“{review.comment}”</blockquote>
            <p className="mt-2 text-sm text-muted-foreground">
              {review.name}, {review.date},{" "}
              <a
                href={review.source === "Google" ? GOOGLE_MAPS_URL : `${HOMESTARS_PROFILE_URL}/reviews`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                {review.source} review
              </a>
            </p>
          </>
        )}

        {area.recentWork && (
          <>
            <h2 className="text-3xl font-bold mt-12 mb-4">Recent work in {area.name}</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              {area.recentWork.map((job) => (
                <li key={job}>{job}</li>
              ))}
            </ul>
            <Link to="/projects" className="inline-block mt-4 text-primary underline">See our projects</Link>
          </>
        )}

        <h2 className="text-3xl md:text-5xl font-extrabold leading-[0.95] mt-12 mb-4">How we can <span className="accent">help</span></h2>
        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
          {services.map((service) => (
            <li key={service.slug}>
              <Link to={`/services/${service.slug}`} className="text-primary underline">{service.name}</Link>
              : {service.summary}
            </li>
          ))}
        </ul>
        <Link to="/services" className="inline-block mt-4 text-primary underline">View all services</Link>

        <h2 className="text-3xl md:text-5xl font-extrabold leading-[0.95] mt-12 mb-4">Nearby <span className="accent">areas</span></h2>
        <ul className="flex flex-wrap gap-4">
          {area.nearby.map((nearbySlug) => {
            const nearby = getArea(nearbySlug);
            return nearby ? (
              <li key={nearby.slug}>
                <Link to={`/service-areas/${nearby.slug}`} className="text-primary underline">
                  Movers in {nearby.name}
                </Link>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </div>
  );
};

export default AreaDetail;
