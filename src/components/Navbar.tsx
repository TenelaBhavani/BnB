import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Properties", path: "/properties" },
  { label: "Experiences", path: "/experiences" },
  { label: "Locate Us", path: "/locate-us" },
  { label: "About", path: "/about" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isHome ? "bg-primary/80 backdrop-blur-sm" : "bg-primary"
    }`}>
      <div className="container mx-auto flex items-center justify-between py-4 px-6 lg:px-12">
        <Link to="/" className="flex flex-col items-center">
          <span className="font-display text-3xl italic text-primary-foreground tracking-wide">
            Elysium
          </span>
          <span className="text-[10px] uppercase tracking-[0.35em] text-gold-light font-body">
            Hotels & Resorts
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-10">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="text-primary-foreground/80 hover:text-gold text-xs uppercase tracking-[0.2em] font-body transition-colors duration-300"
            >
              {link.label}
            </Link>
          ))}
          <Link to="/booking" className="btn-luxury text-primary-foreground border-gold-light hover:bg-gold hover:text-primary text-[11px]">
            Book Now
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="lg:hidden text-primary-foreground"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-primary overflow-hidden"
          >
            <div className="flex flex-col items-center gap-6 py-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="text-primary-foreground/80 hover:text-gold text-sm uppercase tracking-[0.2em] font-body transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/booking"
                onClick={() => setIsOpen(false)}
                className="btn-luxury text-primary-foreground border-gold-light hover:bg-gold hover:text-primary"
              >
                Book Now
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
