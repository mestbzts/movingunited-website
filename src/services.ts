// Service pages. Edit the text here; pages, links and sitemap follow automatically.
export type Service = {
  slug: string;
  name: string; // used in links and menus
  heading: string;
  headingAccent: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  intro: string[];
  includes: { title: string; text: string }[];
  prepare: string[];
  recentWork?: string[];
  faqs: { q: string; a: string }[];
};

export const services: Service[] = [
  {
    slug: "residential-moving",
    name: "Residential moving",
    heading: "House and condo movers in",
    headingAccent: "Toronto",
    metaTitle: "House & Condo Movers in Toronto | Moving United",
    metaDescription:
      "House, condo and apartment movers in Toronto and the GTA. Packing, furniture disassembly, transport and reassembly. Request a free quote.",
    summary: "House, condo and apartment moves across Toronto and the GTA, from packing the first box to putting the bed back together.",
    intro: [
      "Every home moves differently. A downtown condo runs on elevator bookings and loading dock times, while a family house means stairs, a garage and a basement full of things you forgot you owned. We plan the crew, the truck and the timing around both the home you are leaving and the one you are moving into.",
      "You choose how much we do. We can pack everything, pack only the fragile pieces, or move boxes you have packed yourself.",
    ],
    includes: [
      { title: "Packing and unpacking", text: "Full packing, or help with the items you would rather not pack yourself." },
      { title: "Furniture apart and back together", text: "Beds, tables, wardrobes and sectionals are taken apart for the move and reassembled in the right room." },
      { title: "Careful handling", text: "Tell us about artwork, antiques and other special items so we can plan how to wrap and carry them." },
      { title: "Local and long-distance", text: "Moves within the city, across the GTA and further away." },
    ],
    prepare: [
      "Both addresses, and whether each is a house, condo or apartment",
      "Floors, stairs and elevator booking times",
      "A rough list of large furniture and anything fragile or very heavy",
      "Whether you want packing, and your preferred date",
    ],
    recentWork: ["Luxury home move in North York (September 2025): transport, unwrapping, assembly, placement and clean-up"],
    faqs: [
      { q: "Do you move condos and apartments?", a: "Yes. Ask your property manager for the elevator booking rules and any insurance paperwork the building needs, and send us those details with your quote request." },
      { q: "Can you take furniture apart and put it back together?", a: "Yes. Disassembly and reassembly are part of what we do on moving day. Let us know which pieces need it so we can allow the time." },
      { q: "Do you move pianos?", a: "Yes. We move upright, spinet, console and digital pianos, on their own or as part of your move. Tell us about any stairs when you ask for a quote." },
      { q: "Are you insured?", a: "Yes. We carry $2 million in liability insurance and $15,000 in coverage for your belongings in transit. If your building needs a certificate, ask us when you request your quote." },
      { q: "When should I book?", a: "Summer and month-end are the busiest times to move in Toronto. We suggest booking at least four weeks ahead if you have a fixed date." },
      { q: "Is the quote free?", a: "Yes. Quotes are free and there is no obligation to book. Our guide to moving costs, linked below, explains what affects the price." },
    ],
  },
  {
    slug: "office-movers",
    name: "Office and commercial moving",
    heading: "Office and commercial movers in",
    headingAccent: "Toronto",
    metaTitle: "Office & Commercial Movers in Toronto | Moving United",
    metaDescription:
      "Office movers in Toronto and the GTA for office relocations and commercial moves. After-hours and weekend moves, equipment and setup. Free quotes.",
    summary: "Office relocations, clinic moves, venue setups and commercial deliveries, planned around your working hours.",
    intro: [
      "For a business, the real cost of a move is the time you are closed. We plan the order of work with you first, then move after hours or on a weekend where that keeps your team working.",
      "We have relocated a busy physiotherapy centre, delivered and set up furniture at the Metro Toronto Convention Centre, and delivered and assembled 150 chairs for a university library.",
    ],
    includes: [
      { title: "After-hours and weekend moves", text: "We can work outside your opening hours to reduce disruption." },
      { title: "Office furniture and equipment", text: "Desks, chairs, cabinets and IT equipment moved, assembled and placed." },
      { title: "Labelling and floor plans", text: "Items are labelled by destination, so each piece lands where your floor plan says it should." },
      { title: "Commercial delivery and setup", text: "Furniture and fixtures delivered, assembled and positioned for venues, stores and institutions." },
    ],
    prepare: [
      "Both addresses, with loading dock and elevator rules",
      "Number of workstations and any heavy or sensitive equipment",
      "The hours your business can and cannot be interrupted",
      "A floor plan of the new space, even a simple sketch",
    ],
    recentWork: [
      "Physiotherapy centre relocation, Toronto (December 2024): after-hours move with same-day setup",
      "Metro Toronto Convention Centre furniture delivery and setup (April 2025)",
      "University library chairs, Guelph (May 2025): 150 chairs delivered and assembled",
    ],
    faqs: [
      { q: "Can you move our office on a weekend or in the evening?", a: "Yes. After-hours and weekend moves are available. Tell us your opening hours when you request a quote." },
      { q: "Do you move computers and IT equipment?", a: "Yes, we relocate IT equipment. Back up your data and list the equipment in advance so it can be labelled and packed properly." },
      { q: "Are you insured?", a: "Yes. We carry $2 million in liability insurance and $15,000 in coverage for goods in transit. If your building needs a certificate, ask us when you request your quote." },
      { q: "Do you only move offices?", a: "No. We also move clinics and stores, and deliver and set up furniture for venues and institutions." },
    ],
  },
  {
    slug: "piano-movers",
    name: "Piano moving",
    heading: "Piano movers in",
    headingAccent: "Toronto and the GTA",
    metaTitle: "Piano Movers in Toronto & the GTA | Moving United",
    metaDescription:
      "Upright, spinet, console and digital piano movers in Toronto, York Region and the GTA. Insured crew. Free quote: (437) 505-8275.",
    summary: "Upright, spinet, console and digital pianos moved across Toronto, York Region and the GTA.",
    intro: [
      "We can move your piano on its own or as part of a full home move. Every piano move starts with the same questions: how heavy it is, and how it gets from the room to the truck.",
      "Send us photos and measurements before moving day and we will tell you whether it can be done safely. If it can't, we will say so before you book.",
    ],
    includes: [
      { title: "Upright pianos", text: "The tallest and usually the heaviest of the four. Tell us the height and the make if you know them." },
      { title: "Console pianos", text: "A mid-height piano found in many homes." },
      { title: "Spinet pianos", text: "The shortest acoustic upright style, but still heavy for its size." },
      { title: "Digital pianos", text: "Lighter than an acoustic piano, and the stand can often be taken apart for the move." },
    ],
    prepare: [
      "The type of piano, and the make and model if you know them",
      "Its height, width and depth",
      "Photos of the piano, the stairs and the doorways at both addresses",
      "The number of steps, any turns and the narrowest width",
      "Elevator size and booking rules for a condo or apartment",
      "Both addresses and your preferred date",
    ],
    faqs: [
      { q: "Can you move a piano on stairs?", a: "Often, yes. It depends on how heavy the piano is and how narrow the staircase is. Tight turns, low ceilings and small landings matter too, so send us photos and measurements with your quote request." },
      { q: "How much does it cost to move a piano?", a: "It depends on the type of piano, the stairs, the distance and the access at both addresses. Quotes are free, with no obligation to book." },
      { q: "Can you move only a piano?", a: "Yes. You do not need to book a full move." },
      { q: "Do you move grand pianos?", a: "No. We move upright, spinet, console and digital pianos, but not grand or baby grand pianos." },
      { q: "Are you insured?", a: "Yes. We carry $2 million in liability insurance and $15,000 in coverage for belongings in transit. Ask how that applies to your piano when you request a quote." },
      { q: "How do I get my piano ready?", a: "Clear the path to the door, take music, lamps and ornaments off the top, and close the lid over the keys. Moving can affect tuning, so many owners let an acoustic piano settle for a few weeks before having it tuned. We do not tune pianos." },
    ],
  },
  {
    slug: "furniture-assembly",
    name: "Furniture assembly",
    heading: "Furniture assembly in",
    headingAccent: "Toronto",
    metaTitle: "Furniture Assembly in Toronto & the GTA | Moving United",
    metaDescription:
      "Furniture assembly and disassembly in Toronto and the GTA for homes, offices and stores. Beds, tables, chairs and more. Request a free quote.",
    summary: "Furniture taken apart, moved and put back together, for homes, offices and stores.",
    intro: [
      "Large pieces often will not fit through a doorway or into an elevator in one piece. We take them apart, keep the hardware together, and rebuild them where you want them.",
      "Assembly can be part of your move or a larger delivery. We have assembled everything from bedroom furniture to 150 chairs for a university library.",
    ],
    includes: [
      { title: "Disassembly before a move", text: "Bed frames, tables, wardrobes and shelving taken apart for safe transport." },
      { title: "Reassembly after a move", text: "Furniture rebuilt and placed in the right room." },
      { title: "Offices and stores", text: "Chairs, desks and display furniture assembled and positioned to your plan." },
    ],
    prepare: [
      "A list or photos of the furniture",
      "Assembly instructions, if you still have them",
      "The room each piece belongs in",
      "Your address, floor and elevator details",
    ],
    recentWork: [
      "University library chairs, Guelph (May 2025): 150 chairs delivered and assembled",
      "Furniture store moving, assembly and staging, Toronto (October 2024)",
    ],
    faqs: [
      { q: "Is furniture assembly included in a move?", a: "We offer it as part of a move. List the pieces that need it when you ask for a quote so the estimate covers the time." },
      { q: "Do you assemble furniture for businesses?", a: "Yes. We have assembled and placed furniture for a university library and a furniture store." },
    ],
  },
  {
    slug: "staging",
    name: "Staging",
    heading: "Home and event staging in",
    headingAccent: "Toronto",
    metaTitle: "Home & Event Staging in Toronto | Moving United",
    metaDescription:
      "Staging help in Toronto and the GTA for home sales, events and stores. Furniture moved, assembled and placed to your plan. Free quotes.",
    summary: "Furniture delivered, assembled and placed to plan, for home sales, events and showrooms.",
    intro: [
      "Staging is a moving job with a deadline: everything has to arrive undamaged, go exactly where the plan says and be finished before the doors open. We handle the loading, delivery, assembly, placement and final touch-ups.",
      "For the TIFF VIP Lounge in September 2025, we worked with Canapy Furniture to move and stage their furniture according to the design plan.",
    ],
    includes: [
      { title: "Homes for sale", text: "Staging to help your property look its best for showings and open houses." },
      { title: "Events and venues", text: "Furniture brought in, placed to the design plan and touched up before guests arrive." },
      { title: "Stores and showrooms", text: "Furniture moved, assembled and arranged on the floor." },
    ],
    prepare: [
      "The address and the date everything must be ready",
      "A design plan, sketch or photos of the look you want",
      "Where the furniture is coming from",
      "Venue or building access times",
    ],
    recentWork: [
      "TIFF VIP Lounge staging with Canapy Furniture, Toronto (September 2025)",
      "Furniture store staging, Toronto (October 2024)",
    ],
    faqs: [
      { q: "Can you work from our designer's plan?", a: "Yes. Send us the plan and we will place each piece to match it." },
      { q: "Can you stage my home and then move me?", a: "Yes. We offer both, so mention your listing date and your moving date in the same quote request." },
    ],
  },
  {
    slug: "furniture-disposal",
    name: "Furniture disposal",
    heading: "Furniture removal and disposal in",
    headingAccent: "Toronto",
    metaTitle: "Furniture Removal & Disposal Toronto | Moving United",
    metaDescription:
      "Furniture removal in Toronto and the GTA during your move: couches, sofas, beds and more, with disposal or donation help. Get a free quote.",
    summary: "Responsible disposal and donation help for the things you are not taking with you.",
    intro: [
      "Moving fewer things makes a move quicker. If a sofa, mattress or old desk is not coming to the new place, we can take it away as part of your move, so it is not left for you to deal with after the truck has gone.",
      "Pieces that are still in good condition may be suitable for donation. Tell us which ones you would like to see reused.",
    ],
    includes: [
      { title: "Unwanted furniture", text: "Items you no longer need are removed during your move." },
      { title: "Donation help", text: "Usable furniture can be set aside for donation instead of disposal." },
      { title: "Homes and offices", text: "Useful when you are downsizing, clearing a basement or closing an office." },
    ],
    prepare: [
      "A list or photos of what needs to go",
      "Which items could be donated",
      "Stairs, elevators and where a truck can park",
      "Your date, and whether it is part of a move",
    ],
    faqs: [
      { q: "Can you take things away on moving day?", a: "Yes. List the items in your quote request so we can plan space on the truck." },
      { q: "Can you take away a couch or sofa?", a: "Yes. Couch and sofa disposal can be part of your move. Send us a photo and the size, and mention any stairs or elevators." },
      { q: "What should I decide before you arrive?", a: "Sort items into keep, donate and discard, and label them. It prevents mix-ups and saves time on the day." },
    ],
  },
  {
    slug: "handyman",
    name: "Handyman work",
    heading: "Moving-day handyman in",
    headingAccent: "Toronto",
    metaTitle: "Handyman Help for Your Toronto Move | Moving United",
    metaDescription:
      "Light handyman work in Toronto and the GTA for moving and staging: mirrors and decor hung, furniture tightened, small items installed. Free quotes.",
    summary: "The small jobs that turn a room full of boxes into a home: mirrors hung, furniture tightened and small items installed.",
    intro: [
      "Once the furniture is in, there is usually a short list left over. The mirror needs to go up, a table wobbles, and nobody can find the screwdriver. We can take care of light handyman work while we are there for your move.",
      "It is also useful before you sell. Loose furniture and bare walls stand out in listing photos and at showings.",
    ],
    includes: [
      { title: "Mirrors and light decor", text: "Mirrors, pictures and light decor hung where you want them." },
      { title: "Furniture fixes", text: "Loose furniture tightened or reassembled so it is steady and safe to use." },
      { title: "Small installations", text: "Help with small items that need to be fitted in your new home or office." },
    ],
    prepare: [
      "A list of the jobs, with photos if you can",
      "The size and weight of anything that needs to be hung",
      "The wall type, if you know it, such as drywall, brick or concrete",
      "Whether the work is part of a move or staging, and your date",
    ],
    faqs: [
      { q: "Can you do handyman work on moving day?", a: "Yes. Send us the list with your quote request so we can allow the time and bring the right tools." },
      { q: "What kind of jobs do you take on?", a: "Light work such as hanging mirrors and decor, tightening or reassembling furniture and installing small items. If you are not sure about a job, send us a photo and ask." },
    ],
  },
];

export const getService = (slug?: string) => services.find((s) => s.slug === slug?.toLowerCase());
