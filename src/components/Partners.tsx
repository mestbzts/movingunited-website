import { partners } from "@/partners";

// The tiles stay white in dark mode so partner logos keep their own colours.
const Partners = () => {
  if (!partners.length) return null;
  return (
    <section className="mu-sec mu-tight" data-no-reveal>
      <div className="mu-wrap mu-split">
        <h2>Our partners</h2>
        <ul className="mu-partners">
          {partners.map((partner) => (
            <li key={partner.url}>
              <a href={partner.url} target="_blank" rel="noopener">
                <img src={partner.logo} alt={partner.name} width={partner.width} height={partner.height} loading="lazy" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Partners;
