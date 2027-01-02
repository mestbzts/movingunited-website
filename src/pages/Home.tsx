import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import InstagramPosts from "@/components/InstagramPosts";
import Testimonials from "@/components/Testimonials";
import GoogleReviews from "@/components/GoogleReviews";
import residentialImage from "@/assets/residential-moving.webp";
import commercialImage from "@/assets/commercial-moving.webp";
import officeImage from "@/assets/storage-services.webp";
import residentialSmall from "@/assets/residential-moving-800.webp";
import commercialSmall from "@/assets/commercial-moving-800.webp";
import officeSmall from "@/assets/storage-services-800.webp";
import { areas } from "@/areas";
import { QUOTE_ANCHOR } from "@/components/moving-day/story";
import QuoteForm from "@/components/QuoteForm";
import Partners from "@/components/Partners";
import HeroVideo from "@/components/moving-day/HeroVideo";

const services = [
  { title: "Residential moving", text: "Home moves handled by experienced movers", slug: "residential-moving", image: residentialImage, small: residentialSmall },
  { title: "Commercial moving", text: "Business moves planned to keep downtime low", slug: "office-movers", image: commercialImage, small: commercialSmall },
  { title: "Office relocation", text: "Office moves with minimal disruption to your work", slug: "office-movers", image: officeImage, small: officeSmall },
];

const steps = [
  { title: "Contact us", text: "Tell us what you’re moving, where and when" },
  { title: "Get a free quote", text: "You receive a detailed estimate for your move" },
  { title: "We move your goods", text: "Our crew transports your belongings safely" },
  { title: "Assembly and disassembly", text: "We take furniture apart and put it back together" },
  { title: "Unload at destination", text: "We place everything where you need it" },
];

const quotePoints = ["Free estimates", "Licensed and insured movers", "Packing, wrapping and assembly"];

const reasons = [
  "Licensed and insured movers",
  "Open Monday to Saturday",
  "Competitive pricing",
  "Free estimates",
  "Furniture disassembly and reassembly",
  "Insured moves",
];

const Checks = ({ items }: { items: string[] }) => (
  <ul className="mu-checks">
    {items.map((item) => (
      <li key={item}>
        <Check size={18} strokeWidth={1.5} aria-hidden />
        {item}
      </li>
    ))}
  </ul>
);

// Styles are the .mu-* rules in index.css.
const Home = () => (
  <div className="min-h-screen">
    <HeroVideo />

    <section id={QUOTE_ANCHOR} className="mu-sec mu-navy mu-quote" data-no-reveal>
      <div className="mu-wrap">
        <div>
          <h2>Get your free moving quote</h2>
          <p className="mu-sub">
            Tell us where you’re moving from, where you’re going and when. We’ll get back to you with a clear,
            no‑obligation estimate.
          </p>
          <Checks items={quotePoints} />
          <a className="mu-call" href="tel:4375058275">Prefer to talk? (437) 505-8275</a>
        </div>
        <QuoteForm />
      </div>
    </section>

    <section className="mu-sec" data-no-reveal>
      <div className="mu-wrap">
        <div className="mu-head">
          <h2>Our services</h2>
          <p className="mu-sub">
            Homes, businesses and offices, plus <Link to="/services/piano-movers" className="underline">piano moving</Link>,
            staging, furniture assembly, handyman work and disposal
          </p>
        </div>
        <ul className="mu-services">
          {services.map((service) => (
            <li key={service.title} className="mu-service">
              <img
                src={service.image}
                srcSet={`${service.small} 800w, ${service.image} 1100w`}
                sizes="(min-width: 768px) 50vw, 100vw"
                width={1100}
                height={619}
                alt=""
                loading="lazy"
              />
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <Link className="mu-link" to={`/services/${service.slug}`}>About {service.title.toLowerCase()}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="mu-sec mu-sand" data-no-reveal>
      <div className="mu-wrap">
        <div className="mu-head">
          <h2>How your move works</h2>
          <p className="mu-sub">Five steps, from first call to everything in place</p>
        </div>
        <ol className="mu-steps">
          {steps.map((step, i) => (
            <li key={step.title}>
              <b>{i + 1}</b>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="mu-sec mu-why" data-no-reveal>
      <div className="mu-wrap mu-split">
        <h2>Why choose Moving United</h2>
        <Checks items={reasons} />
      </div>
    </section>

    <Partners />

    <section className="mu-sec mu-sand" data-no-reveal>
      <div className="mu-wrap mu-split">
        <h2>Areas we serve</h2>
        <ul className="mu-areas">
          {areas.map((area) => (
            <li key={area.slug}><Link to={`/service-areas/${area.slug}`}>{area.name}</Link></li>
          ))}
        </ul>
      </div>
    </section>

    <section className="mu-sec" data-no-reveal>
      <div className="mu-wrap">
        <div className="mu-cta mu-navy">
          <div>
            <h2>Ready to move?</h2>
            <p className="mu-sub">Tell us about your move and get a free, no‑obligation quote</p>
          </div>
          <Link className="mu-btn mu-btn-light" to="/contact">Contact us</Link>
        </div>
      </div>
    </section>

    <section className="mu-sec mu-sand mu-ig" data-no-reveal>
      <div className="mu-wrap">
        <div>
          <h2>Our latest moves on Instagram</h2>
          <p className="mu-sub">Photos and reels from recent jobs</p>
        </div>
        <a className="mu-btn mu-btn-quiet" href="https://www.instagram.com/movingunited.ca/" target="_blank" rel="noopener noreferrer">
          Follow @movingunited.ca
        </a>
        <InstagramPosts />
      </div>
    </section>

    <Testimonials />
    {/* renders nothing until /api/google-reviews returns reviews */}
    <GoogleReviews />
  </div>
);

export default Home;
