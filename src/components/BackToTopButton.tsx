import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const BackToTopButton = () => {
  const [visible, setVisible] = useState(false);

  // hidden until the visitor has scrolled down a full screen
  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className={`mu-top ${visible ? "is-on " : ""}fixed bottom-5 right-5 lg:right-[calc(var(--rail-top,var(--rail,8rem))+1rem)] z-40 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white shadow-lg ring-1 ring-white/10 transition hover:bg-secondary`}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
};

export default BackToTopButton;
