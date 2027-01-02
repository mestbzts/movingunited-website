// Service area pages. Edit the text here; pages, links and sitemap follow automatically.
export type Area = {
  slug: string;
  name: string;
  summary: string;
  intro: string;
  tips: { title: string; text: string }[];
  nearby: string[];
  recentWork?: string[];
  metaTitle?: string;
  metaDescription?: string;
  sections?: { title: string; text: string[]; service: string }[]; // service: slug to link to
  review?: string; // name of a client from this area, as written in clientReviews.ts
};

export const areas: Area[] = [
  {
    slug: "toronto",
    name: "Toronto",
    summary: "Condo, house and business moves across the city, from downtown towers to residential side streets.",
    intro: "Moving in Toronto often comes down to access: elevators, loading docks and curb space. Moving United helps households and businesses plan those details along with the move itself.",
    tips: [
      { title: "Book the service elevator", text: "Condo and apartment buildings commonly set moving windows. Ask your property manager for the booking rules, any deposit and any insurance paperwork." },
      { title: "Plan where the truck will stop", text: "Check whether your building has a loading dock and its height limit. On streets without one, find out what parking arrangements apply." },
      { title: "Allow for traffic", text: "Downtown moves can be affected by rush hour, road work and events, so share your timing limits when you ask for a quote." },
    ],
    nearby: ["north-york", "scarborough", "mississauga", "vaughan"],
    recentWork: ["TIFF VIP Lounge staging (September 2025)", "Metro Toronto Convention Centre delivery and setup (April 2025)", "Physiotherapy centre relocation (December 2024)"],
    metaTitle: "Downtown Toronto Movers: Condos & Offices | Moving United",
    metaDescription: "Movers for condos, houses, offices and pianos in downtown Toronto and across the city. Free, no-obligation quote: (437) 505-8275.",
  },
  {
    slug: "north-york",
    name: "North York",
    summary: "Help with high-rise moves along busy corridors and larger house moves in established neighbourhoods.",
    intro: "North York ranges from high-rise living around Yonge Street to detached homes in areas such as Willowdale and Don Mills. We tailor the crew and plan to the kind of property you are leaving and the one you are moving into.",
    tips: [
      { title: "Tell us both building types", text: "A move from a tower to a house needs different timing and equipment than a house-to-house move." },
      { title: "List large furniture early", text: "Note wardrobes, sectionals and dining sets that may need to be taken apart to get through doors or into an elevator." },
      { title: "Protect floors and finishes", text: "Point out delicate floors, railings or walls before the move starts so they can be covered." },
    ],
    nearby: ["toronto", "scarborough", "vaughan", "markham"],
    recentWork: ["Luxury home move (September 2025)"],
    metaTitle: "North York Movers: Condo & Office Moves | Moving United",
    metaDescription: "Condo, house, office and piano movers in North York. Packing and furniture assembly too. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "Office moves in North York",
        text: [
          "Moving an office in a North York tower usually means two sets of building rules. Send us the loading dock hours, freight elevator bookings and any insurance requirements for both addresses, and we will plan the order of work around them.",
          "Evening and weekend moves are available if you need to stay open during the day.",
        ],
        service: "office-movers",
      },
    ],
  },
  {
    slug: "scarborough",
    name: "Scarborough",
    summary: "Apartment, townhouse and family home moves in east Toronto.",
    intro: "From apartment towers to bungalows in neighbourhoods such as Agincourt, Guildwood and Malvern, Scarborough moves come in many sizes. Moving United can help with packing, furniture and getting items you no longer need out of the way.",
    tips: [
      { title: "Clear out before you pack", text: "Basements, garages and storage lockers add time. Ask about disposal and donation for anything you are not taking." },
      { title: "Check stairs and walkways", text: "Mention split-level layouts, narrow basement stairs or long walks from the door to the truck." },
      { title: "Reserve building access", text: "In apartment buildings, confirm the elevator and loading area with management before choosing a start time." },
    ],
    nearby: ["toronto", "north-york", "markham"],
    metaTitle: "Scarborough Movers: Home & Apartment Moves | Moving United",
    metaDescription: "Apartment, townhouse, house and piano movers in Scarborough. Packing, assembly and disposal too. Free, no-obligation quote: (437) 505-8275.",
  },
  {
    slug: "mississauga",
    name: "Mississauga",
    summary: "City Centre condo moves, suburban house moves and office relocations.",
    intro: "Mississauga moves can mean a condo near City Centre, a family home in Meadowvale or Streetsville, or an office in one of the city's business parks. We help with both residential and commercial relocations.",
    tips: [
      { title: "Coordinate two sets of rules", text: "If you are moving between condos, match the elevator bookings at both ends before fixing the date." },
      { title: "Schedule office moves around work", text: "Ask about after-hours or weekend moving to reduce disruption to your team." },
      { title: "Label by destination room", text: "Clear labels on boxes and equipment make unloading quicker, especially in larger homes and offices." },
    ],
    nearby: ["toronto", "woodbridge", "orangeville"],
    metaTitle: "Mississauga Movers: Home & Office Moves | Moving United",
    metaDescription: "House, condo, office and piano movers in Mississauga. After-hours office moves and furniture assembly. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "Office and commercial moves in Mississauga",
        text: [
          "If your business is moving between units in a business park or into an office tower, the plan starts with your working hours. We can move after hours or on a weekend, so the packing up and setting up happen while your team is away.",
          "Desks, chairs, cabinets and IT equipment are labelled by destination, moved and put back together to your floor plan. Ask both property managers about loading docks, freight elevators and any insurance paperwork, and send us the rules with your quote request.",
        ],
        service: "office-movers",
      },
      {
        title: "House and condo moves in Mississauga",
        text: [
          "A City Centre condo move runs on elevator bookings, while a house in Streetsville or Meadowvale usually means stairs, a garage and a basement. Tell us which you are leaving and which you are moving into, because the crew and timing depend on both.",
        ],
        service: "residential-moving",
      },
    ],
  },
  {
    slug: "vaughan",
    name: "Vaughan",
    summary: "Moves for new condos, family homes and businesses across Vaughan.",
    intro: "Vaughan includes new towers around the Vaughan Metropolitan Centre, communities such as Maple and Thornhill, and busy commercial areas such as Concord. Moving United plans each job around the property and your schedule.",
    tips: [
      { title: "Ask about new-building access", text: "Newly occupied buildings can have limited elevator slots during move-in periods, so book early." },
      { title: "Confirm your closing day", text: "If keys depend on a real estate closing, tell us so the plan can allow for a later handover." },
      { title: "Separate business equipment", text: "For commercial moves, list IT equipment, files and heavy items in advance." },
    ],
    nearby: ["woodbridge", "kleinburg", "richmond-hill", "north-york"],
    metaTitle: "Vaughan Movers: Home & Office Moves | Moving United",
    metaDescription: "House, condo, office and piano movers in Vaughan. After-hours office moves and furniture assembly. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "Office and commercial moves in Vaughan",
        text: [
          "Commercial moves in areas such as Concord can mix office furniture with stock, shelving or equipment. List them separately when you ask for a quote so we can plan what loads first and what needs to be running first at the other end.",
          "We move offices, clinics and stores, and deliver and set up furniture. After-hours and weekend moves are available if closing during the day is not an option.",
        ],
        service: "office-movers",
      },
      {
        title: "House and condo moves in Vaughan",
        text: [
          "Moving into a tower near the Vaughan Metropolitan Centre is mostly about the elevator booking. Moving from a house in Maple or Thornhill is mostly about volume. We can pack everything, pack only the fragile pieces, or move boxes you have packed yourself.",
        ],
        service: "residential-moving",
      },
    ],
  },
  {
    slug: "woodbridge",
    name: "Woodbridge",
    summary: "House and townhouse moves in west Vaughan, including furniture assembly.",
    intro: "Woodbridge combines established streets near Market Lane with newer family subdivisions. Moving United helps move full households, including furniture that needs to be taken apart and put back together.",
    tips: [
      { title: "Walk through the whole house", text: "Include the basement, garage, patio and shed in your item list so the estimate reflects everything." },
      { title: "Flag oversized pieces", text: "Large dining tables, cabinets and exercise equipment may need extra hands or disassembly." },
      { title: "Plan driveway space", text: "Keep the driveway clear and tell neighbours if the truck may need room on the street." },
    ],
    nearby: ["vaughan", "kleinburg", "mississauga"],
    metaTitle: "Woodbridge Movers: Home & Office Moves | Moving United",
    metaDescription: "House, townhouse, office and piano movers in Woodbridge, Ontario. Furniture assembly too. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "Office and commercial moves in Woodbridge",
        text: [
          "If your business is in a commercial unit, tell us about loading doors, parking for the truck and anything heavy, such as shelving or equipment. We move and reassemble office furniture, and can work after hours so you lose less of the working day.",
        ],
        service: "office-movers",
      },
    ],
  },
  {
    slug: "kleinburg",
    name: "Kleinburg",
    summary: "Careful moves for homes in and around Kleinburg village.",
    intro: "Kleinburg's village setting and surrounding residential streets call for planning around truck access, large furnishings and valuable pieces. Share the details of your property and we will plan the move around them.",
    tips: [
      { title: "Identify valuable items", text: "Tell us about artwork, antiques and fragile furniture so they can be wrapped and placed with care." },
      { title: "Describe the approach", text: "Mention long or sloped driveways, gates and landscaping that affect where a truck can park." },
      { title: "Consider staging", text: "If you are selling first, ask about staging help before your listing goes live." },
    ],
    nearby: ["woodbridge", "vaughan", "orangeville"],
    metaTitle: "Kleinburg Movers: House Moves & Packing | Moving United",
    metaDescription: "House and piano movers in Kleinburg, Ontario. Packing, furniture assembly and staging too. Free, no-obligation quote: (437) 505-8275.",
  },
  {
    slug: "richmond-hill",
    name: "Richmond Hill",
    summary: "Family home, townhouse and office moves in central York Region.",
    intro: "Whether you are near Yonge Street, in Bayview Hill or up toward Oak Ridges, Moving United can help move your home or business in Richmond Hill, with packing and furniture assembly when you need it.",
    tips: [
      { title: "Decide who packs", text: "Tell us whether you want full packing, help with fragile items only, or transport of boxes you packed." },
      { title: "Measure the new space", text: "Check doorways and stairwells at your new address before moving large furniture." },
      { title: "Keep essentials with you", text: "Set aside documents, medication and chargers so they do not go on the truck." },
    ],
    nearby: ["markham", "vaughan", "aurora", "stouffville"],
    sections: [
      {
        title: "Office moves in Richmond Hill",
        text: [
          "We can move your office outside working hours, with furniture and IT equipment labelled, moved and set up to your floor plan. Share the loading and elevator rules for both buildings when you ask for a quote.",
        ],
        service: "office-movers",
      },
    ],
    metaTitle: "Richmond Hill Movers: Home & Office Moves | Moving United",
    metaDescription: "House, condo, office and piano movers in Richmond Hill. Packing and furniture assembly too. Free, no-obligation quote: (437) 505-8275.",
  },
  {
    slug: "markham",
    name: "Markham",
    summary: "Home moves from Unionville to Cornell, and relocations for Markham offices.",
    intro: "Markham has heritage streets in Unionville, newer neighbourhoods such as Cornell and a large business community. Moving United handles household moves and office relocations.",
    tips: [
      { title: "Check older doorways", text: "Heritage homes can have tighter entries and stairs, so note any large pieces that may need disassembly." },
      { title: "Ask about laneway access", text: "Where garages face a rear lane, decide in advance whether loading will be from the front or back." },
      { title: "Map your new office", text: "A simple floor plan showing desks and equipment helps everything land in the right place." },
    ],
    nearby: ["richmond-hill", "stouffville", "scarborough", "north-york"],
    metaTitle: "Markham Movers: Home & Office Moves | Moving United",
    metaDescription: "House, condo, office and piano movers in Markham. After-hours office moves and furniture assembly. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "Office and commercial moves in Markham",
        text: [
          "For a Markham office move, we work from your floor plan. Each desk, cabinet and computer is labelled for the spot it is going to, then moved, reassembled and placed there.",
          "Back up your data before moving day and tell us about servers, printers or anything heavy. If you need to keep trading, ask about an evening or weekend move.",
        ],
        service: "office-movers",
      },
      {
        title: "House moves in Markham",
        text: [
          "A heritage home in Unionville and a newer house in Cornell need different plans. Older doorways may mean taking furniture apart inside, and rear-lane garages can change where we load. We take beds, tables and wardrobes apart for the move and rebuild them in the right room.",
        ],
        service: "residential-moving",
      },
    ],
  },
  {
    slug: "stouffville",
    name: "Stouffville",
    summary: "Moves in town and in the surrounding communities of Whitchurch-Stouffville.",
    intro: "Moving United helps households and businesses in Stouffville and nearby communities such as Ballantrae, for both local moves and moves into other parts of the region.",
    tips: [
      { title: "Say if you are rural", text: "Share details about gravel lanes, outbuildings and the distance from the house to where a truck can park." },
      { title: "Plan ahead if you are downsizing", text: "Decide early what is going, what is being donated and what needs disposal." },
      { title: "Give us both addresses", text: "Travel between the two homes affects timing, so include them in your quote request." },
    ],
    nearby: ["markham", "uxbridge", "aurora", "richmond-hill"],
    review: "Garth Fairman, Stouffville",
    metaTitle: "Stouffville Movers: Home & Office Moves | Moving United",
    metaDescription: "House, office and piano movers in Stouffville, Ontario. Packing, furniture assembly and disposal. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "Office and business moves in Stouffville",
        text: [
          "We move offices, clinics and stores in Stouffville, whether you are changing units in town or relocating to Markham or Toronto. Give us your opening hours and a list of furniture and equipment, and ask about an evening or weekend move.",
        ],
        service: "office-movers",
      },
    ],
  },
  {
    slug: "aurora",
    name: "Aurora",
    summary: "Residential and small business moves in Aurora.",
    intro: "From homes near the historic Yonge Street core to newer subdivisions, Moving United helps Aurora residents and businesses move with a plan that covers packing, furniture and timing.",
    tips: [
      { title: "Book around month-end", text: "Month-end and summer dates tend to be busy, so ask for your preferred day early." },
      { title: "Check curb access downtown", text: "If you are moving near the Yonge Street core, work out where the truck can stop to load." },
      { title: "Plan reassembly", text: "List beds and other furniture you want set up the same day." },
    ],
    nearby: ["newmarket", "richmond-hill", "stouffville"],
    metaTitle: "Aurora Movers: Home & Office Moves | Moving United",
    metaDescription: "House, condo, office and piano movers in Aurora. After-hours office moves and furniture assembly. Free, no-obligation quote: (437) 505-8275.",
    sections: [
      {
        title: "House and apartment moves in Aurora",
        text: [
          "You choose how much we do: full packing, help with fragile items only, or moving boxes you have packed yourself. We take beds, tables and wardrobes apart before the move and rebuild them at the new address.",
          "If you are moving between Aurora and Toronto, give us both addresses and your elevator times so the travel is built into the schedule.",
        ],
        service: "residential-moving",
      },
      {
        title: "Small business moves in Aurora",
        text: [
          "We move offices, clinics and stores, and can work in the evening or on a weekend. Tell us your opening hours, what equipment you have and which room needs to be ready first.",
        ],
        service: "office-movers",
      },
    ],
  },
  {
    slug: "newmarket",
    name: "Newmarket",
    summary: "House, apartment and business moves in Newmarket.",
    intro: "Moving United helps with moves in Newmarket, from places near the historic Main Street to family homes across town, as well as longer moves to or from Toronto and York Region.",
    tips: [
      { title: "Set priorities for unloading", text: "Tell us which rooms need to be usable first, such as bedrooms and the kitchen." },
      { title: "Declutter room by room", text: "Moving fewer items saves time. Ask about disposal for furniture you are leaving behind." },
      { title: "Confirm parking", text: "Apartment and downtown addresses may need a reserved loading spot." },
    ],
    nearby: ["aurora", "uxbridge", "stouffville"],
    metaTitle: "Newmarket Movers: Home & Apartment Moves | Moving United",
    metaDescription: "House, apartment, business and piano movers in Newmarket, Ontario. Packing and assembly too. Free, no-obligation quote: (437) 505-8275.",
  },
  {
    slug: "uxbridge",
    name: "Uxbridge",
    summary: "Moves for homes in town and rural properties around Uxbridge.",
    intro: "An Uxbridge move may involve a house in town or a rural property with a barn, workshop or long driveway. Describe what you have and Moving United will plan the loading around it.",
    tips: [
      { title: "Inventory outbuildings", text: "Tools, machinery and outdoor equipment are easy to leave off a list, so include them." },
      { title: "Think about ground conditions", text: "Snow, mud or soft shoulders can change where a truck can safely park." },
      { title: "Allow travel time", text: "For moves to or from the city, an earlier start leaves more room for unloading." },
    ],
    nearby: ["stouffville", "newmarket", "markham"],
    metaTitle: "Uxbridge Movers: Town & Rural Moves | Moving United",
    metaDescription: "House, business and piano movers in Uxbridge, Ontario, in town and on rural properties. Free, no-obligation quote: (437) 505-8275.",
  },
  {
    slug: "orangeville",
    name: "Orangeville",
    summary: "Local moves and moves between Orangeville and the Toronto area.",
    intro: "Moving United serves Orangeville households and businesses, including moves between Orangeville and communities closer to Toronto.",
    tips: [
      { title: "Build in the drive", text: "A move to or from the Toronto area includes meaningful travel time, so share both addresses for an accurate estimate." },
      { title: "Watch the winter forecast", text: "In colder months, clear and salt walkways before the crew arrives." },
      { title: "Pack for the journey", text: "Cushion fragile items well and seal boxes fully before a longer trip." },
    ],
    nearby: ["kleinburg", "woodbridge", "mississauga"],
    metaTitle: "Orangeville Movers: Local & Toronto Moves | Moving United",
    metaDescription: "Orangeville movers for houses, businesses and pianos, in town or to and from the Toronto area. Free, no-obligation quote: (437) 505-8275.",
  },
];

export const getArea = (slug?: string) => areas.find((a) => a.slug === slug?.toLowerCase());
