import { Link } from "react-router-dom";
import { Facebook, Instagram } from "lucide-react";
import GoogleTag from "@/components/GoogleTag";
import { areas } from "@/areas";
import { services } from "@/services";
import { HOURS } from "@/hours";
import logoDark from "@/assets/logo-dark.webp";

const toTop = () => window.scrollTo(0, 0);

const pages = [
  ["About us", "/about"],
  ["Services", "/services"],
  ["Projects", "/projects"],
  ["Blog", "/blog"],
  ["Contact", "/contact"],
  ["Privacy policy", "/privacy"],
];

const Footer = () => (
  <>
    <GoogleTag />
    <footer className="mu-foot">
      <div className="mu-wrap">
        <div className="mu-ready">
          <h2>Ready when you are</h2>
          <div className="mu-row">
            <Link className="mu-btn mu-btn-light" to="/contact" onClick={toTop}>Get a free quote</Link>
            <a className="mu-btn mu-btn-line" href="tel:+14375058275">(437) 505-8275</a>
          </div>
        </div>
        <div className="mu-cols">
          <div>
            <img src={logoDark} alt="Moving United" width={800} height={229} loading="lazy" />
            <p>Home and office moves across Toronto and York Region, by licensed, insured movers</p>
            <div className="mu-social">
              <a href="https://www.facebook.com/profile.php?id=61580116989375" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <Facebook size={20} strokeWidth={1.5} aria-hidden />
              </a>
              <a href="https://www.instagram.com/movingunited.ca/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <Instagram size={20} strokeWidth={1.5} aria-hidden />
              </a>
            </div>
          </div>
          <div>
            <h3>Pages</h3>
            <ul>
              {pages.map(([name, to]) => (
                <li key={to}><Link to={to} onClick={toTop}>{name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3><Link to="/services" onClick={toTop}>Services</Link></h3>
            <ul>
              {services.map((s) => (
                <li key={s.slug}><Link to={`/services/${s.slug}`} onClick={toTop}>{s.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3><Link to="/contact" onClick={toTop}>Contact</Link></h3>
            <ul>
              <li><a href="tel:+14375058275">(437) 505-8275</a></li>
              <li><a href="mailto:info@movingunited.ca">info@movingunited.ca</a></li>
              <li className="mu-hours">{HOURS[0]}<br />{HOURS[1]}</li>
            </ul>
          </div>
        </div>
        <div className="mu-towns">
          <h3><Link to="/service-areas" onClick={toTop}>Areas we serve</Link></h3>
          <ul>
            {areas.map((area) => (
              <li key={area.slug}><Link to={`/service-areas/${area.slug}`} onClick={toTop}>{area.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="mu-legal">
          <p>&copy; {new Date().getFullYear()} Moving United. All rights reserved.</p>
          <p>Your move, our mission</p>
        </div>
      </div>
    </footer>
  </>
);

export default Footer;
