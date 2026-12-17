// Live local time in Toronto, like a shop sign. Renders a placeholder on the
// server so pre-rendered pages don't bake in the build time.
import { useEffect, useState } from "react";

const format = () =>
  new Intl.DateTimeFormat("en-CA", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Toronto",
  }).format(new Date());

const TorontoClock = ({ className = "" }: { className?: string }) => {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    setTime(format());
    const id = window.setInterval(() => setTime(format()), 20000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={`label-mono inline-flex items-center gap-2 ${className}`}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-secondary" />
      </span>
      Toronto <span className="tabular-nums">{time}</span>
    </span>
  );
};

export default TorontoClock;
