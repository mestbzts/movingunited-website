import canapyLogo from "@/assets/partners/canapy.webp";
import istikbalLogo from "@/assets/partners/istikbal-toronto.webp";
import safeSpaceLogo from "@/assets/partners/safe-space.webp";

// Partners shown on the home page. The section stays hidden on the live site
// until there is at least one entry here. To add one, put the logo file in
// src/assets/partners/, import it above the list, and add a line:
//   { name: "Company name", logo: companyLogo, width: 640, height: 160, url: "https://www.example.com/" },
export type Partner = { name: string; logo: string; width: number; height: number; url: string };

export const partners: Partner[] = [
  { name: "Canapy Furniture", logo: canapyLogo, width: 261, height: 42, url: "https://www.canapyfurniture.com/" },
  { name: "Safe Space Rehabilitation Centre", logo: safeSpaceLogo, width: 640, height: 134, url: "https://safespace.ca/" },
  { name: "Istikbal Toronto", logo: istikbalLogo, width: 640, height: 163, url: "https://istikbaltoronto.ca/" },
];
