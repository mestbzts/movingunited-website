// Light version of the story for phones, older devices and visitors who
// prefer reduced motion: real photos that cross-fade, plus a van on a road.
import { Truck } from "lucide-react";
import heroImage from "@/assets/hero-moving.jpg";
import packingImage from "@/assets/fragile.jpg";
import loadingImage from "@/assets/residential-moving.jpg";
import arrivalImage from "@/assets/bigmove.jpg";
import { chapters } from "./story";

const photos: Record<string, string> = {
  intro: heroImage,
  packing: packingImage,
  loading: loadingImage,
  drive: heroImage,
  arrival: arrivalImage,
  quote: arrivalImage,
};

const StoryFallback = ({ active, progress }: { active: number; progress: number }) => (
  <div className="absolute inset-0 overflow-hidden bg-primary">
    {chapters.map((c, i) => (
      <div
        key={c.id}
        className="absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none"
        style={{
          opacity: i === active ? 1 : 0,
          backgroundImage: `linear-gradient(rgba(10, 43, 83, 0.55), rgba(31, 97, 94, 0.55)), url(${photos[c.id]})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
    ))}
    {/* the road and van show how far along moving day you are */}
    <div className="absolute left-6 right-6 bottom-20 md:bottom-16 h-1 rounded-full bg-white/30">
      <div className="h-full rounded-full bg-white" style={{ width: `${progress * 100}%` }} />
      <Truck
        aria-hidden="true"
        className="absolute -top-8 h-8 w-8 text-white -translate-x-1/2"
        style={{ left: `${progress * 100}%` }}
      />
    </div>
  </div>
);

export default StoryFallback;
