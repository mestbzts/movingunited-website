// Blog addresses and search text. The article bodies live in pages/BlogDetail.tsx, matched by id.
// Old /blog/0-style addresses redirect to these in vercel.json.
export const posts = [
  {
    id: 0,
    slug: "how-to-prepare-for-a-big-move",
    title: "How to Prepare for a Big Move",
    description: "How to prepare for a big move in Toronto or the GTA: a week-by-week timeline, decluttering, packing supplies and a first-night box.",
    published: "2025-03-15",
    service: "residential-moving",
  },
  {
    id: 1,
    slug: "staging-your-home-for-sale",
    title: "Staging Your Home for Sale",
    description: "Practical home staging tips to help your property look its best for photos, showings and open houses before you sell.",
    published: "2025-02-10",
    service: "staging",
  },
  {
    id: 2,
    slug: "commercial-relocation-checklist",
    title: "Commercial Relocation Checklist",
    description: "An office relocation checklist covering planning, IT equipment, staff communication and moving day, to keep downtime low.",
    published: "2024-03-05",
    service: "office-movers",
  },
  {
    id: 3,
    slug: "packing-guide-for-fragile-items",
    title: "Packing Guide for Fragile Items",
    description: "How to pack fragile items for a move: the right boxes and padding, and how to wrap and label breakable belongings.",
    published: "2024-02-28",
    service: "residential-moving",
  },
  {
    id: 4,
    slug: "moving-timeline-and-checklist",
    title: "Moving Timeline & Checklist",
    description: "A step-by-step moving timeline and checklist, from the first planning weeks through to moving day and settling in.",
    published: "2025-01-23",
    service: "residential-moving",
  },
];

export const getPost = (slugOrId?: string) =>
  posts.find((p) => p.slug === slugOrId?.toLowerCase() || String(p.id) === slugOrId?.replace(/^Blog/i, ""));
export const postPath = (id: number) => `/blog/${posts.find((p) => p.id === id)?.slug ?? id}`;
