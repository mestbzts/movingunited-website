import { ReactNode, useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScrollRoad from "./site/ScrollRoad";

interface LayoutProps {
  children: ReactNode;
}

// Sections fade up as they enter the viewport. The class is only added once
// JavaScript runs, so pre-rendered pages are fully visible without it.
const useSectionReveal = (path: string) => {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            observer.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );
    // wait a frame so the new page's sections are in the DOM
    const frame = requestAnimationFrame(() =>
      document.querySelectorAll("main section:not([data-no-reveal])").forEach((el) => observer.observe(el))
    );
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [path]);
};

const Layout = ({ children }: LayoutProps) => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  useSectionReveal(pathname);
  // Links open the new page at its top; Back and Forward keep the browser's position.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ScrollRoad />
      {/* room for the road: a strip under the navbar on phones, the right edge on desktop */}
      <div className="flex flex-1 flex-col pt-[var(--strip,40px)] lg:mr-[var(--rail,8rem)] lg:pt-0">
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
