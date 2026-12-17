import { ArrowUp } from "lucide-react";

const BackToTopButton = () => (
  <button
    type="button"
    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    aria-label="Back to top"
    className="fixed bottom-5 right-5 lg:right-32 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white shadow-lg ring-1 ring-white/10 transition hover:bg-secondary"
  >
    <ArrowUp className="h-4 w-4" />
  </button>
);

export default BackToTopButton;
