import { ReactNode, useEffect } from "react";
import { useLocation } from "react-router-dom";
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
  useSectionReveal(pathname);
  useEffect(() => {
    // let the opening loader know the app is running; it slides away
    // once its counter reaches 100
    document.getElementById("boot-loader")?.setAttribute("data-app", "ready");
  }, []);
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ScrollRoad />
      {/* room for the road: a strip under the navbar on phones, the right edge on desktop */}
      <div className="flex flex-1 flex-col pt-[40px] lg:mr-32 lg:pt-0">
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
