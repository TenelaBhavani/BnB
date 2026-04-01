import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-hotel.jpg";

const HeroSection = () => {
  return (
    <section className="relative h-screen overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Elysium Heritage Hotel at golden hour"
          className="w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-primary/50" />
      </div>

      <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <span className="font-display text-7xl md:text-9xl italic text-primary-foreground">
            Elysium
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <p className="text-primary-foreground/80 uppercase tracking-[0.5em] text-xs md:text-sm font-body mt-4">
            Hotels & Resorts
          </p>
          <div className="luxury-divider mt-6 bg-gold" />
          <p className="text-primary-foreground/70 uppercase tracking-[0.4em] text-[10px] md:text-xs font-body mt-4">
            Since 1887
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="mt-12"
        >
          <Link to="/properties" className="btn-luxury text-primary-foreground border-primary-foreground/40 hover:bg-primary-foreground hover:text-primary">
            Explore Our Properties
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <div className="w-px h-12 bg-primary-foreground/30 mx-auto animate-pulse" />
      </motion.div>
    </section>
  );
};

export default HeroSection;
