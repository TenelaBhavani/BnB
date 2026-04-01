import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto section-padding">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
            <span className="font-display text-3xl italic text-primary-foreground">Elysium</span>
            <p className="text-xs uppercase tracking-[0.3em] text-gold-light mt-1 font-body">Hotels & Resorts</p>
            <p className="text-primary-foreground/60 text-sm mt-4 font-body leading-relaxed">
              Heritage luxury redefined. Since 1887, we have been curating extraordinary experiences across India's most enchanting destinations.
            </p>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-6 font-body">Properties</h4>
            <div className="flex flex-col gap-3">
              <Link to="/property/heritage-manor" className="text-primary-foreground/60 hover:text-gold text-sm transition-colors font-body">The Heritage Manor</Link>
              <Link to="/property/mountain-retreat" className="text-primary-foreground/60 hover:text-gold text-sm transition-colors font-body">The Mountain Retreat</Link>
              <Link to="/property/lakeside-palace" className="text-primary-foreground/60 hover:text-gold text-sm transition-colors font-body">The Lakeside Palace</Link>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-6 font-body">Explore</h4>
            <div className="flex flex-col gap-3">
              <Link to="/experiences" className="text-primary-foreground/60 hover:text-gold text-sm transition-colors font-body">Experiences</Link>
              <Link to="/about" className="text-primary-foreground/60 hover:text-gold text-sm transition-colors font-body">Our Story</Link>
              <Link to="/booking" className="text-primary-foreground/60 hover:text-gold text-sm transition-colors font-body">Book a Stay</Link>
            </div>
          </div>

          <div>
            <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-6 font-body">Contact</h4>
            <div className="flex flex-col gap-3 text-primary-foreground/60 text-sm font-body">
              <p>reservations@elysiumhotels.com</p>
              <p>+91 98765 43210</p>
              <p>Darjeeling, West Bengal, India</p>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-16 pt-8 text-center">
          <p className="text-primary-foreground/40 text-xs tracking-widest uppercase font-body">
            © {new Date().getFullYear()} Elysium Hotels & Resorts. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
