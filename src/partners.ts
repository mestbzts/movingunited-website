import canapyLogo from "@/assets/partners/canapy.png";
import istikbalLogo from "@/assets/partners/istikbal-toronto.png";
import safeSpaceLogo from "@/assets/partners/safe-space.png";

// Partners shown on the home page. The section stays hidden on the live site
// until there is at least one entry here. To add one, put the logo file in
// src/assets/partners/, import it above the list, and add a line:
//   { name: "Company name", logo: companyLogo, url: "https://www.example.com/" },
export type Partner = { name: string; logo: string; url: string };

export const partners: Partner[] = [
  { name: "Canapy Furniture", logo: canapyLogo, url: "https://www.canapyfurniture.com/" },
  { name: "Safe Space Rehabilitation Centre", logo: safeSpaceLogo, url: "https://safespace.ca/" },
  { name: "Istikbal Toronto", logo: istikbalLogo, url: "https://istikbaltoronto.ca/" },
];
