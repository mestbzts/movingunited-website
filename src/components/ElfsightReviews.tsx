import { useEffect, useRef } from "react";

const SCRIPT_SRC = "https://elfsightcdn.com/platform.js";

// Elfsight reviews widget. Its content and settings are managed in the Elfsight dashboard.
const ElfsightReviews = () => {
  const anchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = anchor.current;
    if (!element) return;
    // The script is large, so fetch it only when the visitor scrolls near. It is
    // loaded once and also picks up the widget after page changes.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
        const script = document.createElement("script");
        script.src = SCRIPT_SRC;
        script.async = true;
        document.body.appendChild(script);
      },
      { rootMargin: "800px" }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={anchor} className="min-h-px">
      <div className="elfsight-app-47e19cbe-b50b-40c4-a69f-0c41bc99a677 mb-8" data-elfsight-app-lazy />
    </div>
  );
};

export default ElfsightReviews;
