// Light version of the story for phones, older devices and visitors who
// prefer reduced motion: stills from the moving day film that cross-fade,
// plus a van on a road.
import { Truck } from "lucide-react";
import packingImage from "@/assets/moving-day/scene-1.jpg";
import loadingImage from "@/assets/moving-day/scene-2.jpg";
import driveImage from "@/assets/moving-day/scene-3.jpg";
import arrivalImage from "@/assets/moving-day/scene-4.jpg";
import { chapters } from "./story";

const photos: Record<string, string> = {
  intro: driveImage,
  packing: packingImage,
  loading: loadingImage,
  drive: driveImage,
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
          backgroundImage: `linear-gradient(rgba(10, 43, 83, 0.25), rgba(31, 97, 94, 0.35)), url(${photos[c.id]})`,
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
