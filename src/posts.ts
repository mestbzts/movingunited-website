// Blog addresses, titles and search text. Each article's text is in src/articles/<id>.md.
// Keep descriptions between 70 and 160 characters.
// Old /blog/0-style addresses redirect to these in vercel.json.
export const posts = [
  {
    id: 0,
    slug: "how-to-prepare-for-a-big-move",
    title: "How to Prepare for a Move in Toronto and the GTA",
    metaTitle: "How to Prepare for a Move in Toronto",
    category: "Moving Tips",
    description: "How to prepare for a move in Toronto or the GTA: condo elevator bookings, truck parking, decluttering, packing and what movers need for a quote.",
    published: "2025-03-15",
    updated: "2026-12-29",
    service: "residential-moving",
  },
  {
    id: 1,
    slug: "staging-your-home-for-sale",
    title: "How to Stage Your Home for Sale in Toronto and the GTA",
    metaTitle: "Home Staging Tips for Toronto Sellers",
    category: "Staging",
    description: "Home staging tips for Toronto and GTA sellers: what to remove, how to set up each room, condo advice, a photo-day list and a simple timeline.",
    published: "2025-02-10",
    updated: "2026-12-29",
    service: "staging",
  },
  {
    id: 2,
    slug: "commercial-relocation-checklist",
    title: "Office Relocation Checklist for Toronto Businesses",
    metaTitle: "Office Relocation Checklist for Toronto",
    category: "Commercial",
    description: "An office relocation checklist for Toronto and GTA businesses: building rules, floor plans, IT, labelling and what to do on moving day.",
    published: "2024-03-05",
    updated: "2026-12-29",
    service: "office-movers",
  },
  {
    id: 3,
    slug: "packing-guide-for-fragile-items",
    title: "How to Pack Fragile Items for a Move",
    metaTitle: "How to Pack Fragile Items for a Move",
    category: "Packing Guide",
    description: "How to pack fragile items for a move: dishes, glasses, mirrors, artwork, TVs and lamps, with winter moving tips from Toronto movers.",
    published: "2024-02-28",
    updated: "2026-12-29",
    service: "residential-moving",
  },
  {
    id: 4,
    slug: "moving-timeline-and-checklist",
    title: "8-Week Moving Checklist for Toronto and the GTA",
    metaTitle: "8-Week Moving Checklist for Toronto",
    category: "Planning",
    description: "An 8-week moving checklist for Toronto, York Region and GTA homes, from booking movers and elevators to moving day and your first week.",
    published: "2025-01-23",
    updated: "2026-12-29",
    service: "residential-moving",
  },
  {
    id: 5,
    slug: "moving-cost-toronto",
    title: "What Affects the Cost of Movers in Toronto?",
    metaTitle: "Cost of Movers in Toronto: What Affects It",
    category: "Planning",
    description: "What affects the cost of movers in Toronto and the GTA: access, crew size, packing and dates. Plus what to ask when you compare moving quotes.",
    published: "2026-12-31",
    updated: "2026-12-31",
    service: "residential-moving",
  },
];

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export const getPost = (slugOrId?: string) =>
  posts.find((p) => p.slug === slugOrId?.toLowerCase() || String(p.id) === slugOrId?.replace(/^Blog/i, ""));
export const postPath = (id: number) => `/blog/${posts.find((p) => p.id === id)?.slug ?? id}`;
