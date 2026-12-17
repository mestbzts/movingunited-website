import { Link } from "react-router-dom";
import { Phone, Mail, Facebook, Instagram, ArrowUpRight } from "lucide-react";
import GoogleTag from "@/components/GoogleTag";
import { areas } from "@/areas";
import Marquee from "@/components/site/Marquee";
import TorontoClock from "@/components/site/TorontoClock";

const services = [
  "Residential moving",
  "Commercial moving",
  "Office relocation",
  "Staging",
  "Furniture assembly",
  "Disposal services",
];

const toTop = () => window.scrollTo(0, 0);

const linkClass = "text-white/70 hover:text-white transition-colors";

const Footer = () => (
  <>
    <GoogleTag />
    <footer className="mt-24 bg-ink text-white overflow-hidden">
      {/* big scrolling services strip */}
      <div className="border-b border-white/10 py-8">
        <Marquee words={[...services, "Packing", "Storage"]} className="text-5xl md:text-7xl" />
      </div>

      <div className="container mx-auto px-4 pt-16">
        {/* call to action */}
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between border-b border-white/10 pb-14">
          <div>
            <p className="label-mono text-white/50 mb-4">(∞) — Your move is next</p>
            <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] max-w-3xl">
              Ready when <span className="font-serif italic font-normal text-[#7fd4c9]">you are.</span>
            </h2>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to="/contact"
              onClick={toTop}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 font-semibold text-ink transition hover:bg-[#7fd4c9]"
            >
              Get a free quote <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:+14375058275"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/30 px-8 font-semibold transition hover:bg-white/10"
            >
              <Phone className="h-4 w-4" /> 437-505-8275
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <p className="label-mono text-white/50 mb-4">(01) — Moving United</p>
            <p className="text-white/70 text-sm leading-relaxed max-w-xs">
              Professional moving services you can trust. Making your move smooth and stress-free.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a href="https://www.facebook.com/profile.php?id=61580116989375" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={linkClass}>
                <Facebook className="h-5 w-5" />
              </a>
              <a href="https://www.instagram.com/movingunited.ca/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={linkClass}>
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <p className="label-mono text-white/50 mb-4">(02) — Pages</p>
            <ul className="space-y-2.5 text-sm">
              {[
                ["About Us", "/about"],
                ["Services", "/services"],
                ["Projects", "/projects"],
                ["Blog", "/blog"],
                ["Contact", "/contact"],
                ["Privacy Policy", "/privacy"],
              ].map(([name, to]) => (
                <li key={to}>
                  <Link to={to} onClick={toTop} className={linkClass}>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="label-mono text-white/50 mb-4">
              (03) —{" "}
              <Link to="/services" onClick={toTop} className="hover:text-white">
                Services
              </Link>
            </p>
            <ul className="space-y-2.5 text-sm">
              {services.map((s) => (
                <li key={s}>
                  <Link to="/services" onClick={toTop} className={linkClass}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="label-mono text-white/50 mb-4">
              (04) —{" "}
              <Link to="/contact" onClick={toTop} className="hover:text-white">
                Contact
              </Link>
            </p>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2 text-white/70">
                <Phone className="h-4 w-4" />
                <a href="tel:+14375058275" className="hover:text-white">437-505-8275</a>
              </li>
              <li className="flex items-center gap-2 text-white/70">
                <Mail className="h-4 w-4" />
                <a href="mailto:info@movingunited.ca" className="hover:text-white">info@movingunited.ca</a>
              </li>
              <li className="text-white/70">
                Mon-Fri: 8am - 8pm
                <br />
                Sat: 8am - 7pm
              </li>
              <li>
                <TorontoClock className="text-white/50" />
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-10">
          <p className="label-mono text-white/50 mb-4">
            (05) —{" "}
            <Link to="/service-areas" onClick={toTop} className="hover:text-white">
              Areas we serve
            </Link>
          </p>
          <ul className="flex flex-wrap gap-2">
            {areas.map((area) => (
              <li key={area.slug}>
                <Link
                  to={`/service-areas/${area.slug}`}
                  onClick={toTop}
                  className="inline-block rounded-full border border-white/15 px-4 py-1.5 text-sm text-white/70 transition hover:border-white/50 hover:text-white"
                >
                  {area.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* giant outlined wordmark */}
      <div aria-hidden="true" className="select-none overflow-hidden">
        <p className="text-outline whitespace-nowrap text-center font-extrabold leading-[0.8] tracking-tighter text-white/25 text-[15vw] translate-y-[12%]">
          MOVING UNITED
        </p>
      </div>
      <div className="container mx-auto px-4 py-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-2 text-xs text-white/50">
        <p>&copy; {new Date().getFullYear()} Moving United. All rights reserved.</p>
        <p className="font-mono uppercase tracking-[0.2em]">Your move. Our mission.</p>
      </div>
    </footer>
  </>
);

export default Footer;
