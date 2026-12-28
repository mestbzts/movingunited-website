export type ClientReview = {
  source: "Google" | "HomeStars";
  name: string;
  date: string;
  rating: number;
  comment: string;
};

// Real reviews, copied word for word from the Google and HomeStars profiles in src/reviewLinks.ts.
// Keep the wording exactly as the client wrote it.
export const CLIENT_REVIEWS: ClientReview[] = [
  {
    source: "Google",
    name: "Sara Sinicropi",
    date: "September 2026",
    rating: 5,
    comment:
      "I highly recommend Martin and his crew. They were careful, respectful and efficient in packing and moving our furniture. We have called them numerous times and will continue to. They are the best!",
  },
  {
    source: "HomeStars",
    name: "HomeStars user from Oshawa",
    date: "December 2026",
    rating: 5,
    comment:
      "Excellent movers. They arrived on time, handled everything with care, and nothing was damaged. Professional, efficient, and friendly throughout. Highly recommend.",
  },
  {
    source: "Google",
    name: "Aras Huseyin Aras",
    date: "October 2026",
    rating: 5,
    comment:
      "If you’re looking for honest and reliable movers, these guys are definitely the ones to go with. They take great care of your belongings and treat them like their own. Highly recommend them!",
  },
  {
    source: "HomeStars",
    name: "Debbie Gladding, Queensville",
    date: "May 2026",
    rating: 5,
    comment:
      "The guys came over and were very professional and took care of the job. There were some difficult pieces to move in and worked with the small space. Thanks for getting me settled. Much appreciated that they came over on Mother’s Day.",
  },
  {
    source: "Google",
    name: "Sharon K Shaji",
    date: "April 2026",
    rating: 5,
    comment:
      "Great team, very efficient and quick. They handled everything with care, and the best part was that they helped with both disassembly and reassembly of furniture.",
  },
  {
    source: "HomeStars",
    name: "Diana Winsor, Milton",
    date: "November 2026",
    rating: 5,
    comment:
      "Highly recommend Martin, and his team from United Moving👏🤩..very professional, reasonably priced, and they made the move go smoothly for me😄 Well done guys!👍👍DianMarie Winsor",
  },
  {
    source: "Google",
    name: "Deniz Maravent",
    date: "October 2026",
    rating: 5,
    comment:
      "They helped us moving from a condo to another one. The quality of the job they do is amazing. They take care of everything making sure nothing is harmed. They are also very handy and make the impossible possible. Their positive attitude and kindness made our tiring day a bless. Thank you very much!",
  },
  {
    source: "HomeStars",
    name: "Garth Fairman, Stouffville",
    date: "October 2026",
    rating: 5,
    comment:
      "Martin and Yusuf were on time and very professional! They got the moving job done pretty fast too. Thanks you Moving United!",
  },
  {
    source: "Google",
    name: "Dave MacNaughton",
    date: "October 2026",
    rating: 5,
    comment:
      "Martin and his crew are amazing they came in did the job with a smile and very professional I will recommend them to everyone. Thanks Martin you guys rock.",
  },
  {
    source: "HomeStars",
    name: "HomeStars user from Toronto",
    date: "May 2026",
    rating: 5,
    comment:
      "Competent and handled a job problem well. Nice guys! We had a friendly chat after the job was finished.",
  },
];
