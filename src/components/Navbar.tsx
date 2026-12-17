import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun, Facebook, Instagram, Phone, ArrowUpRight } from "lucide-react";
import { useTheme } from "next-themes";
import logo from "@/assets/moving-united-logo.png";
import TorontoClock from "@/components/site/TorontoClock";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Services", path: "/services" },
  { name: "Projects", path: "/projects" },
  { name: "Blog", path: "/blog" },
  { name: "Contact", path: "/contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const isActive = (path: string) => location.pathname === path;

  useEffect(() => setIsOpen(false), [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-foreground/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <img src={logo} alt="Moving United" className="h-11" />
          </Link>

          <TorontoClock className="hidden xl:inline-flex" />

          {/* Desktop navigation in small mono caps */}
          <div className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`group relative font-mono text-[11px] uppercase tracking-[0.2em] transition-colors hover:text-foreground ${
                  isActive(link.path) ? "text-foreground" : "text-foreground/60"
                }`}
              >
                {link.name}
                <span
                  className={`absolute -bottom-1.5 left-0 h-px bg-secondary transition-all duration-300 ${
                    isActive(link.path) ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="hidden lg:flex rounded-full"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Button asChild variant="outline" className="hidden md:inline-flex bg-transparent">
              <a href="tel:4375058275">
                <Phone className="h-4 w-4" />
                (437) 505-8275
              </a>
            </Button>
            <Button asChild className="hidden sm:inline-flex">
              <Link to="/contact">
                Get a Quote <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden rounded-full"
              aria-expanded={isOpen}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Full-screen mobile menu, portalled to <body> so the blurred navbar
          doesn't clip it */}
      {isOpen && createPortal(
        <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-ink text-white overflow-y-auto">
          <div className="container mx-auto px-6 py-10 flex flex-col min-h-full">
            <TorontoClock className="text-white/60 mb-8" />
            <ul className="space-y-2">
              {navLinks.map((link, i) => (
                <li key={link.path} className="word-in w-full" style={{ animationDelay: `${i * 0.05}s` }}>
                  <Link
                    to={link.path}
                    className={`flex items-baseline gap-4 text-5xl font-extrabold tracking-tight ${
                      isActive(link.path) ? "text-[#7fd4c9]" : "text-white"
                    }`}
                  >
                    <span className="font-mono text-xs text-white/40">0{i + 1}</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-10 flex flex-col gap-3">
              <Button asChild size="lg" className="bg-white text-ink hover:bg-white/90">
                <Link to="/contact">Get a Quote</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white">
                <a href="tel:4375058275">
                  <Phone className="h-4 w-4" /> (437) 505-8275
                </a>
              </Button>
              <div className="flex items-center gap-4 pt-4">
                <a href="https://www.facebook.com/profile.php?id=61580116989375" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-white/70 hover:text-white">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="https://www.instagram.com/movingunited.ca/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-white/70 hover:text-white">
                  <Instagram className="h-5 w-5" />
                </a>
                <button
                  type="button"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="ml-auto text-white/70 hover:text-white"
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      , document.body)}
    </nav>
  );
};

export default Navbar;
