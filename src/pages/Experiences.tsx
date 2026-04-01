import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import ExperienceSection from "@/components/ExperienceSection";
import Footer from "@/components/Footer";
import heroImage from "@/assets/hero-hotel.jpg";

const Experiences = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative h-[60vh]">
        <img src={heroImage} alt="Elysium Experiences" className="w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-primary/50" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">Curated Moments</p>
            <h1 className="font-heading text-4xl md:text-6xl text-primary-foreground">Experiences</h1>
            <div className="luxury-divider bg-gold mt-6" />
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-warm-white text-center max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <p className="text-muted-foreground text-base leading-relaxed font-body font-light">
            At Elysium, every moment is an experience waiting to unfold. From sunrise yoga on mountain terraces 
            to candlelit heritage dinners, our curated offerings are designed to create memories that transcend 
            the ordinary.
          </p>
        </motion.div>
      </section>

      <ExperienceSection />
      <Footer />
    </div>
  );
};

export default Experiences;
