import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Moon, Sun, Facebook, Instagram, Phone } from "lucide-react";
import { useTheme } from "next-themes";
import Logo from "@/components/site/Logo";
import TorontoClock from "@/components/site/TorontoClock";
import { QUOTE_ANCHOR } from "@/components/moving-day/story";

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
    <nav className="mu-nav sticky top-0 z-50 w-full border-b border-foreground/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <Logo className="h-12 w-auto" />
          </Link>

          {/* Desktop navigation */}
          <div className="mu-links">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} aria-current={isActive(link.path) ? "page" : undefined}>
                {link.name}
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
              <Sun strokeWidth={1.5} className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon strokeWidth={1.5} className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <a href="tel:4375058275" className="mu-btn mu-btn-quiet">
              <Phone className="h-4 w-4" strokeWidth={1.5} />
              (437) 505-8275
            </a>
            {/* the full number above is hidden on phones, so they get this button */}
            <a
              href="tel:4375058275"
              aria-label="Call (437) 505-8275"
              className="sm:hidden grid h-11 w-11 place-items-center rounded-full border border-foreground/15"
            >
              <Phone className="h-5 w-5" strokeWidth={1.5} aria-hidden />
            </a>
            {/* the home page has the quote form on it; other pages link to Contact */}
            {isActive("/") ? (
              <a href={`#${QUOTE_ANCHOR}`} className="mu-btn mu-btn-primary">Get a free quote</a>
            ) : (
              <Link to="/contact" className="mu-btn mu-btn-primary">Get a free quote</Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden rounded-full"
              aria-expanded={isOpen}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-6 w-6" strokeWidth={1.5} /> : <Menu className="h-6 w-6" strokeWidth={1.5} />}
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
                    className={`block text-5xl font-extrabold tracking-tight ${
                      isActive(link.path) ? "text-[#7fd4c9]" : "text-white"
                    }`}
                  >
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
