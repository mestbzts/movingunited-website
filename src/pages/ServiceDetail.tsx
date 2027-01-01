import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import PageHero from "@/components/site/PageHero";
import NotFound from "./NotFound";
import { areas } from "@/areas";
import { getService, services } from "@/services";
import { posts } from "@/posts";

const h2 = "text-3xl font-bold mt-12 mb-6";

const ServiceDetail = () => {
  const { slug } = useParams();
  const service = getService(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!service) return <NotFound />;

  const guides = posts.filter((post) => post.service === service.slug);

  return (
    <div className="min-h-screen">
      <PageHero
        title={service.heading}
        accent={service.headingAccent}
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
        {service.summary}
      </PageHero>

      <section className="py-16 container mx-auto px-4 max-w-4xl">
        <div className="space-y-4 text-lg text-muted-foreground">
          {service.intro.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>

        <h2 className={h2}>What we can do</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {service.includes.map((item) => (
            <Card key={item.title} className="p-6">
              <h3 className="text-lg font-bold mb-2">{item.title}</h3>
              <p className="text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>

        <h2 className={h2}>What to tell us for an accurate quote</h2>
        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
          {service.prepare.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        {service.recentWork && (
          <>
            <h2 className={h2}>Recent work</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              {service.recentWork.map((job) => (
                <li key={job}>{job}</li>
              ))}
            </ul>
            <Link to="/projects" className="inline-block mt-4 text-primary underline">See our projects</Link>
          </>
        )}

        <h2 className={h2}>Common questions</h2>
        <div className="space-y-6">
          {service.faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="text-lg font-bold mb-1">{faq.q}</h3>
              <p className="text-muted-foreground">{faq.a}</p>
            </div>
          ))}
        </div>

        {guides.length > 0 && (
          <>
            <h2 className={h2}>Helpful guides</h2>
            <ul className="list-disc pl-6 space-y-2">
              {guides.map((post) => (
                <li key={post.id}>
                  <Link to={`/blog/${post.slug}`} className="text-primary underline">{post.title}</Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <h2 className={h2}>Where we work</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {areas.map((area) => (
            <li key={area.slug}>
              <Link to={`/service-areas/${area.slug}`} className="text-primary underline">{area.name}</Link>
            </li>
          ))}
        </ul>

        <h2 className={h2}>Other services</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {services.filter((s) => s.slug !== service.slug).map((s) => (
            <li key={s.slug}>
              <Link to={`/services/${s.slug}`} className="text-primary underline">{s.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default ServiceDetail;
