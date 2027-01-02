import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Package, Building2, Warehouse, Box, Truck, Shield, Hammer, Piano } from "lucide-react";
import residentialImage from "@/assets/residential-moving.webp";
import commercialImage from "@/assets/commercial-moving.webp";
import storageImage from "@/assets/storage-services.webp";
import PageHero from "@/components/site/PageHero";

const Services = () => {
  const mainServices = [
    {
      title: "Residential Moving",
      description: "Whether you're moving across town or across the country, our residential moving services ensure your belongings arrive safely and on time. We handle everything from packing to unpacking.",
      slug: "residential-moving",
      image: residentialImage,
      features: [
        "Full-service packing and unpacking",
        "Furniture disassembly and reassembly",
        "Specialty item handling",
        "Local and long-distance moves",
      ],
    },
    {
      title: "Commercial Moving",
      description: "Minimize downtime with our efficient commercial moving services. We understand the importance of getting your business up and running quickly in your new location.",
      slug: "office-movers",
      image: commercialImage,
      features: [
        "After-hours and weekend moves",
        "Office furniture and equipment handling",
        "IT equipment relocation",
        "Minimal business disruption",
      ],
    },
    {
      title: "Office Relocation",
      description: "Specialized office moving services designed to keep your business operations running smoothly during the transition to your new workspace.",
      slug: "office-movers",
      image: storageImage,
      features: [
        "Strategic planning and coordination",
        "Minimal downtime approach",
        "Technology and equipment setup",
        "Organized labeling system",
      ],
    },
  ];

  const additionalServices = [
    {
      slug: "piano-movers",
      icon: Piano,
      title: "Piano Moving",
      description: "Upright, spinet, console and digital pianos moved on their own or as part of your move.",
    },
    {
      slug: "staging",
      icon: Box,
      title: "Staging",
      description: "Professional staging services to help your property look its best for showings and open houses.",
    },
    {
      slug: "furniture-assembly",
      icon: Truck,
      title: "Furniture Assembly",
      description: "Expert furniture assembly and disassembly services to ensure safe transport and proper setup.",
    },
    {
      slug: "furniture-disposal",
      icon: Shield,
      title: "Disposal Services",
      description: "Responsible disposal and donation services for items you no longer need during your move.",
    },
    {
      slug: "handyman",
      icon: Hammer,
      title: "Handyman Work",
      description: "Mirrors and light decor hung, loose furniture tightened and small items installed.",
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <PageHero title="Our" accent="services">
        Comprehensive moving solutions designed to meet all your relocation needs.
      </PageHero>

      {/* Main Services */}
      <section className="py-20 container mx-auto px-4">
        <div className="space-y-20">
          {mainServices.map((service, index) => (
            <div 
              key={index} 
              className={`flex flex-col ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} gap-12 items-center`}
            >
              <div className="lg:w-1/2">
                <img 
                  src={service.image} 
                  alt={service.title}
                  loading={index ? "lazy" : undefined}
                  className="rounded-xl shadow-lg w-full h-[400px] object-cover"
                />
              </div>
              <div className="lg:w-1/2">
                <h2 className="text-4xl font-bold mb-4">{service.title}</h2>
                <p className="text-lg text-muted-foreground mb-6">{service.description}</p>
                <ul className="space-y-3 mb-6">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap items-center gap-6">
                  <Button asChild>
                    <Link to="/contact">Request a Quote</Link>
                  </Button>
                  <Link to={`/services/${service.slug}`} className="text-primary underline">
                    More about {service.title.toLowerCase()}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Additional Services */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-12 text-center">Additional <span className="accent">Services</span></h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-8">
            {additionalServices.map((service, index) => (
              <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                <service.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-2xl font-bold mb-3">{service.title}</h3>
                <p className="text-muted-foreground mb-4">{service.description}</p>
                <Link to={`/services/${service.slug}`} className="text-primary underline">
                  More about {service.title.toLowerCase()}
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="bg-ink rounded-[2rem] p-10 md:p-16 text-center text-white">
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-4">Ready to Get <span className="accent">Started?</span></h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Contact us today for a free consultation and quote. Let's make your move smooth and stress-free.
          </p>
          <Button size="lg" asChild className="bg-white text-primary hover:bg-white/90">
            <Link to="/contact">Get Your Free Quote</Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Services;
