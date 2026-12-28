import { partners } from "@/partners";

// The tiles stay white in dark mode so partner logos keep their own colours.
const tile = "flex h-28 w-40 items-center justify-center rounded-2xl p-5 sm:h-32 sm:w-56 sm:p-6";

const Partners = () => {
  if (!partners.length && !__SHOW_PARTNER_SLOTS__) return null;
  return (
    <section className="py-20 container mx-auto px-4">
      <h2 className="text-4xl md:text-6xl font-extrabold leading-[0.95] mb-12 text-center">
        Our <span className="accent">Partners</span>
      </h2>
      <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-4 sm:gap-6">
        {partners.map((partner) => (
          <li key={partner.url}>
            <a
              href={partner.url}
              target="_blank"
              rel="noopener"
              className={`${tile} border bg-white transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary`}
            >
              <img src={partner.logo} alt={partner.name} loading="lazy" className="max-h-full max-w-full object-contain" />
            </a>
          </li>
        ))}
        {!partners.length &&
          Array.from({ length: 4 }, (_, i) => (
            <li key={i} className={`${tile} border-2 border-dashed text-sm text-muted-foreground`}>
              Partner logo
            </li>
          ))}
      </ul>
    </section>
  );
};

export default Partners;
