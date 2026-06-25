import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Compass, PhoneCall } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Listen to scrolls for modern blurred/compact headers on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close hamburger drawer when path changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Packages", path: "/packages" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" }
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  const isHome = location.pathname === "/";

  return (
    <>
      <header 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 h-[72px] flex items-center ${
          scrolled 
            ? "bg-white/95 backdrop-blur-md shadow-sm" 
            : isHome
              ? "bg-transparent shadow-none"
              : "bg-white/50 backdrop-blur-xs"
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] pt-0 flex items-center">
          <div className="flex items-center justify-between w-full h-[74px]">
            
            {/* Logo Identity */}
            <Link to="/" id="header-logo-link" className="flex items-center space-x-0 group h-[68px]">
              <img 
                id="header-logo-img"
                src="/uploads/small logo.png" 
                alt="Outing Obsession Logo" 
                className="h-11 sm:h-13 md:h-15 lg:h-18 w-auto object-contain transition-all group-hover:scale-105 duration-300"
              />
              <div className="flex flex-col">
                <span id="header-logo-title" className={`ml-[-8px] font-bold text-sm sm:text-base leading-tight uppercase tracking-tight transition-colors duration-300 ${
                  isHome && !scrolled ? "text-white" : "text-primary"
                 }`}>
                  Outing Obsession
                </span>
                <span id="header-logo-subtitle" className={`ml-[-6px] text-[8px] sm:text-[9px] md:text-[10px] font-medium tracking-widest uppercase transition-colors duration-300 ${
                  isHome && !scrolled ? "text-white/70" : "text-gray-500"
                }`}>
                  Tour & Travels
                </span>
              </div>
            </Link>

            {/* Desktop Navigation links - pushed to right to create gap from logo */}
            <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6 ml-auto mr-4 xl:mr-8">
              {navLinks.map((link) => {
                const active = isActive(link.path);
                const useWhiteText = isHome && !scrolled;
                
                let linkColorClass = "";
                if (active) {
                  linkColorClass = useWhiteText
                    ? "text-white border-b-2 border-white pb-1"
                    : "text-primary border-b-2 border-primary pb-1";
                } else {
                  linkColorClass = useWhiteText
                    ? "text-white/80 hover:text-white hover:border-b-2 border-white/40 pb-1"
                    : "text-ink/80 hover:text-primary hover:border-b-2 border-primary/40 pb-1";
                }

                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`text-[11px] xl:text-xs font-bold tracking-wide transition-all duration-200 uppercase ${linkColorClass}`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Action Call to Action */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              <a 
                href="tel:+91 7006755609" 
                className={`flex items-center text-[11px] xl:text-xs font-bold transition-colors duration-300 ${
                  isHome && !scrolled ? "text-white hover:text-white/80" : "text-ink hover:text-primary"
                }`}
              >
                <PhoneCall className={`w-3.5 h-3.5 mr-1.5 transition-colors duration-300 ${
                  isHome && !scrolled ? "text-white/90" : "text-primary"
                }`} />
                +91 7006755609
              </a>
              <Link
                to="/contact?enquiry=general"
                className="bg-accent text-white px-4 xl:px-5 py-2 xl:py-2.5 rounded-md hover:opacity-90 transition-opacity text-[10px] xl:text-xs font-bold tracking-wider uppercase inline-flex items-center shadow-sm"
              >
                Plan Your Trip
              </Link>
            </div>

            {/* Hamburger button */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 focus:outline-none transition-colors duration-300 ${
                  isHome && !scrolled ? "text-white hover:text-white/80" : "text-ink hover:text-primary"
                }`}
                aria-label="Toggle navigation menu"
              >
                {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Mobile Drawer (placed outside header to bypass backdrop-filter containing block constraint) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: "easeInOut", duration: 0.35 }}
            className="fixed inset-0 z-[100] bg-white flex flex-col justify-between p-6 lg:hidden overflow-y-auto"
          >
            <div>
              {/* Header inside Drawer */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-5 mb-8">
                <div className="flex items-center space-x-0">
                  <img 
                    src="/uploads/small logo.png" 
                    alt="Outing Obsession Logo" 
                    className="h-11 w-auto object-contain"
                  />
                  <div className="flex flex-col">
                    <span className="ml-[-6px] font-bold text-sm leading-tight uppercase tracking-tight text-primary">
                      Outing Obsession
                    </span>
                    <span className="ml-[-5px] text-[8px] font-medium tracking-widest uppercase text-gray-500">
                      Tour & Travels
                    </span>
                  </div>
                </div>
                
                {/* Drawer Close Button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-ink hover:text-primary focus:outline-none"
                  aria-label="Close navigation menu"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Nav Links */}
              <nav className="flex flex-col space-y-5">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`text-sm font-bold tracking-widest uppercase py-3 border-b border-gray-50 transition-colors ${
                      isActive(link.path) 
                        ? "text-primary border-primary pl-2 border-l-4" 
                        : "text-ink/80 hover:text-primary pl-2"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Drawer Contact & CTA */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col space-y-4">
              <a 
                href="tel:+917006755609" 
                className="flex items-center justify-center py-3 text-sm font-bold text-ink border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <PhoneCall className="w-4 h-4 text-primary mr-2" />
                +91 7006755609
              </a>
              <Link
                to="/contact?enquiry=general"
                onClick={() => setIsOpen(false)}
                className="w-full text-center py-3.5 text-xs font-bold tracking-widest text-white bg-accent rounded-md hover:opacity-95 transition-opacity uppercase shadow-sm"
              >
                Plan Your Trip
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
