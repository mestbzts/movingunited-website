import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import BackToTopButton from "@/components/BackToTopButton";
import { areas } from "@/areas";
import PageHero from "@/components/site/PageHero";

const ServiceAreas = () => (
  <div className="min-h-screen">
    <PageHero index="07" label="Service areas" title="Areas we" accent="serve">
        Moving United serves homes and businesses in Toronto, York Region and surrounding communities.
      </PageHero>

    <section className="py-20 container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {areas.map((area) => (
          <Link key={area.slug} to={`/service-areas/${area.slug}`} onClick={() => window.scrollTo(0, 0)}>
            <Card className="p-6 h-full hover:shadow-lg transition-shadow">
              <MapPin className="h-8 w-8 text-primary mb-3" />
              <h2 className="text-2xl font-bold mb-2">Movers in {area.name}</h2>
              <p className="text-muted-foreground">{area.summary}</p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="text-center mt-12">
        <Button size="lg" asChild>
          <Link to="/contact">Get Your Free Quote</Link>
        </Button>
      </div>
    </section>
    <BackToTopButton />
  </div>
);

export default ServiceAreas;
