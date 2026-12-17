import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Package, Building2, Warehouse, CheckCircle, Phone, FileText, Truck, Wrench, MapPin, Instagram } from "lucide-react";
import InstagramFeedCarousel from "@/components/InstagramFeedCarousel";
import Testimonials from "@/components/Testimonials";
import GoogleReviews from "@/components/GoogleReviews";
import ReviewLinks from "@/components/ReviewLinks";
import residentialImage from "@/assets/residential-moving.jpg";
import commercialImage from "@/assets/commercial-moving.jpg";
import storageImage from "@/assets/storage-services.jpg";
import BackToTopButton from "@/components/BackToTopButton";
import { areas } from "@/areas";
import MovingDayStory from "@/components/moving-day/MovingDayStory";
import { QUOTE_ANCHOR } from "@/components/moving-day/story";
import QuoteForm from "@/components/QuoteForm";
import HeroVideo from "@/components/moving-day/HeroVideo";

const Home = () => {
  const services = [
    {
      title: "Residential Moving",
      description: "Smooth and stress-free home relocations with experienced professionals.",
      icon: Package,
      image: residentialImage,
    },
    {
      title: "Commercial Moving",
      description: "Efficient office and business moving services with minimal downtime.",
      icon: Building2,
      image: commercialImage,
    },
    {
      title: "Office Relocation",
      description: "Seamless office transitions with minimal business disruption.",
      icon: Warehouse,
      image: storageImage,
    },
  ];

  const processSteps = [
    {
      icon: Phone,
      title: "Contact Us",
      description: "Reach out to discuss your moving needs",
    },
    {
      icon: FileText,
      title: "Get a Free Quote",
      description: "Receive a detailed estimate for your move",
    },
    {
      icon: Truck,
      title: "We Move Your Goods",
      description: "Our team safely transports your belongings",
    },
    {
      icon: Wrench,
      title: "Assembly & Disassembly",
      description: "We handle furniture disassembly and reassembly",
    },
    {
      icon: MapPin,
      title: "Unload at Destination",
      description: "We carefully place everything where you need it",
    },
  ];

  const features = [
    "Licensed & Insured Professionals",
    "24/7 Customer Support",
    "Competitive Pricing",
    "Free Estimates",
    "Disassembly & Reassembly Services",
    "Insured Moves",
  ];

  return (
    <div className="min-h-screen">
      {/* Moving day story: scroll through a moving day, ending at the quote form */}
      {/* Hero: the moving day film on a floating 3D screen */}
      <HeroVideo />

      <MovingDayStory />

      {/* Quote form: the last stop of the story */}
      <section id={QUOTE_ANCHOR} data-no-reveal className="scroll-mt-20 py-24 bg-ink">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
            <div className="lg:col-span-2 text-white">
              <p className="label-mono mb-4">(01) — Get your free moving quote</p>
              <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-4">Get your free moving <span className="accent">quote</span></h2>
              <p className="text-xl text-white/85 mb-6">
                Tell us where you're moving from, where you're going and when. We'll get back to you
                quickly with a clear, no-obligation estimate.
              </p>
              <ul className="space-y-3 text-lg">
                {["Free estimates", "Licensed & insured movers", "Packing, wrapping and assembly"].map((f) => (
                  <li key={f} className="flex items-center gap-3">
                    <CheckCircle className="h-6 w-6 flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <a href="tel:4375058275" className="mt-8 inline-flex items-center gap-2 text-lg font-semibold underline">
                <Phone className="h-5 w-5" /> Prefer to talk? 437-505-8275
              </a>
            </div>
            <Card className="lg:col-span-3 p-6 md:p-10 hover:translate-y-0 hover:shadow-none">
              <QuoteForm />
            </Card>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="label-mono mb-4">(02) — Our Services</p>
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-4">Our <span className="accent">Services</span></h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive moving solutions tailored to your needs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={service.image} 
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <service.icon className="h-12 w-12 text-primary mb-4" />
                <h3 className="text-2xl font-bold mb-2">{service.title}</h3>
                <p className="text-muted-foreground mb-4">{service.description}</p>
                <Button variant="ghost" asChild className="group/btn">
                  <Link to="/services">
                    Learn More 
                    <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Our Process Section */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="label-mono mb-4">(03) — Our Moving Process</p>
            <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-4">Our Moving <span className="accent">Process</span></h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Simple, efficient, and stress-free moving in 5 easy steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 max-w-6xl mx-auto">
            {processSteps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="bg-primary text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <step.icon className="h-8 w-8" />
                </div>
                <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="label-mono mb-4">(04) — Why Choose Moving United</p>
            <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-4">Why Choose Moving <span className="accent">United?</span></h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're committed to providing the best moving experience possible
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-primary flex-shrink-0" />
                <span className="text-lg">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4 text-center">
          <p className="label-mono mb-4">(05) — Areas We Serve</p>
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-8">Areas We <span className="accent">Serve</span></h2>
          <ul className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
            {areas.map((area) => (
              <li key={area.slug}>
                <Button variant="outline" asChild>
                  <Link to={`/service-areas/${area.slug}`}>{area.name}</Link>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="bg-ink rounded-[2rem] p-10 md:p-16 text-center text-white">
          <p className="label-mono mb-4">(06) — Ready to Move</p>
          <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-4">Ready to <span className="accent">Move?</span></h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Get a free, no-obligation quote today and experience the difference 
            professional moving services can make.
          </p>
          <Button size="lg" asChild className="bg-white text-primary hover:bg-white/90">
            <Link to="/contact">Contact Us Today</Link>
          </Button>
        </div>
      </section>

      {/* Instagram Section */}
      <section className="py-20 bg-muted">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="label-mono mb-4">(07) — Follow Us on Instagram</p>
            <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-3">Follow Us on <span className="accent">Instagram</span></h2>
            <p className="text-lg text-muted-foreground">See our latest moves, images, and reels.</p>
          </div>
          <div className="mb-8">
            <InstagramFeedCarousel />
          </div>
          <div className="text-center">
            <a
              href="https://www.instagram.com/movingunited.ca/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary hover:underline"
              aria-label="Visit our Instagram profile"
            >
              <Instagram className="h-6 w-6" />
              <span>@movingunited.ca</span>
            </a>
          </div>
        </div>
      </section>

      {/* Testimonials + Comment Form */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Testimonials />
        </div>
      </section>
      <GoogleReviews />
      <ReviewLinks />
      <BackToTopButton />
    </div>
  );
};

export default Home;
