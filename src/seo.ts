// Page titles and descriptions used by the browser and by the pre-render step.
import { areas, getArea } from "./areas";
import { getService, services } from "./services";
import { getPost, posts } from "./posts";
import { postImages } from "./postImages";

export const SITE_URL = "https://www.movingunited.ca";

export type PageMeta = {
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  updated?: string; // date of the last real content change, for the sitemap
};

export const pages: PageMeta[] = [
  {
    path: "/",
    title: "Movers in Toronto & the GTA | Moving United",
    description:
      "Home, office and piano movers in Toronto, York Region and the GTA. Packing, furniture assembly and disposal. Insured. Get a free quote.",
  },
  {
    path: "/about",
    title: "About Our Toronto Moving Company | Moving United",
    description:
      "Learn about Moving United, a moving company serving homes and businesses with moving, staging, furniture assembly and disposal services.",
  },
  {
    path: "/services",
    title: "Moving Services in Toronto & the GTA | Moving United",
    description:
      "Home, office and piano moving in Toronto and the GTA, plus staging, furniture assembly, furniture removal and handyman work. Free quotes.",
  },
  ...services.map((service) => ({
    path: `/services/${service.slug}`,
    title: service.metaTitle,
    description: service.metaDescription,
  })),
  {
    path: "/service-areas",
    title: "Areas We Serve in the GTA | Moving United",
    description:
      "Moving United serves Toronto, Mississauga, Vaughan, Markham, Richmond Hill, Newmarket, Orangeville and nearby communities.",
  },
  ...areas.map((area) => ({
    path: `/service-areas/${area.slug}`,
    title: area.metaTitle ?? `Movers in ${area.name} | Moving United`,
    description: area.metaDescription ?? `${area.summary} Request a free quote from Moving United.`,
  })),
  {
    path: "/projects",
    title: "Recent Moving & Staging Projects | Moving United",
    description:
      "See recent Moving United projects, including home moves, commercial deliveries, venue setups and staging.",
  },
  {
    path: "/blog",
    title: "Moving Tips & Guides | Moving United",
    description:
      "Practical advice on planning, packing, staging and office relocation from Moving United.",
  },
  ...posts.map((post) => ({
    path: `/blog/${post.slug}`,
    title: `${post.metaTitle} | Moving United`,
    description: post.description,
    updated: post.updated,
  })),
  {
    path: "/contact",
    title: "Get a Free Moving Quote | Moving United",
    description:
      "Request a free moving quote online or call Moving United at (437) 505-8275.",
  },
  {
    path: "/privacy",
    title: "Privacy Policy | Moving United",
    description: "How Moving United collects, uses and protects your personal information.",
  },
  {
    path: "/contact-thankyou",
    title: "Thank You | Moving United",
    description: "Your request has been sent to Moving United.",
    noindex: true,
  },
];

export const notFoundMeta: PageMeta = {
  path: "/404",
  title: "Page Not Found | Moving United",
  description: "The page you were looking for could not be found.",
  noindex: true,
};

export const getPageMeta = (pathname: string): PageMeta => {
  const clean = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  return pages.find((p) => p.path === clean) ?? notFoundMeta;
};

const BUSINESS_ID = `${SITE_URL}/#business`; // defined in index.html

const city = (name: string) => ({
  "@type": "City",
  name,
  containedInPlace: { "@type": "AdministrativeArea", name: "Ontario" },
});

const breadcrumbs = (...trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: SITE_URL + path,
  })),
});

// Structured data for one page, as JSON-LD. Empty string when the page needs none.
export const getPageSchema = (pathname: string): string => {
  const { path, description, noindex } = getPageMeta(pathname);
  const [, section, slug] = path.split("/");
  if (noindex || !slug) return "";
  const url = SITE_URL + path;
  let graph: object[] = [];

  const service = section === "services" && getService(slug);
  const area = section === "service-areas" && getArea(slug);
  const post = section === "blog" && getPost(slug);

  if (service) {
    graph = [
      { "@type": "Service", name: service.name, description, url, provider: { "@id": BUSINESS_ID }, areaServed: areas.map((a) => city(a.name)) },
      breadcrumbs(["Services", "/services"], [service.name, path]),
    ];
  } else if (area) {
    graph = [
      { "@type": "Service", name: `Movers in ${area.name}`, serviceType: "Moving", description, url, provider: { "@id": BUSINESS_ID }, areaServed: city(area.name) },
      breadcrumbs(["Service areas", "/service-areas"], [area.name, path]),
    ];
  } else if (post) {
    graph = [
      { "@type": "BlogPosting", headline: post.title, description, url, image: SITE_URL + postImages[post.id], datePublished: post.published, dateModified: post.updated, author: { "@id": BUSINESS_ID }, publisher: { "@id": BUSINESS_ID } },
      breadcrumbs(["Blog", "/blog"], [post.title, path]),
    ];
  }
  // "<" is escaped so text can never close the script tag
  return graph.length ? JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") : "";
};
