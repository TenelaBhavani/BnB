import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PropertyCard from "@/components/PropertyCard";
import ExperienceSection from "@/components/ExperienceSection";
import VideoShowcase from "@/components/VideoShowcase";
import BookingWidget from "@/components/BookingWidget";
import Footer from "@/components/Footer";
import { properties } from "@/data/properties";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />

      {/* Welcome Section */}
      <section className="section-padding bg-warm-white">
        <div className="container mx-auto text-center max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">Welcome</p>
            <h2 className="font-heading text-3xl md:text-5xl text-foreground leading-tight">
              Experience Heritage Luxury
            </h2>
            <div className="luxury-divider mt-6" />
            <p className="text-muted-foreground text-base md:text-lg mt-8 leading-relaxed font-body font-light">
              Nestled in India's most enchanting destinations, Elysium Hotels & Resorts invites you to experience 
              the grandeur of a bygone era. Each of our properties is a lovingly restored heritage estate, 
              offering an intimate blend of colonial elegance and modern comfort.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Properties Section */}
      <section className="section-padding bg-background">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">Our Properties</p>
            <h2 className="font-heading text-3xl md:text-5xl text-foreground">Destinations of Distinction</h2>
            <div className="luxury-divider mt-6" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {properties.map((property, i) => (
              <PropertyCard key={property.id} property={property} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Experiences */}
      <ExperienceSection />

      {/* Video Showcase */}
      <VideoShowcase embedUrl="https://www.youtube.com/embed/H1CIBqDeWQ0?si=Db8qfHi_21dLifC4" />

      {/* Booking CTA */}
      <section className="section-padding bg-secondary">
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">Plan Your Visit</p>
            <h2 className="font-heading text-3xl md:text-4xl text-foreground leading-tight">
              Begin Your Heritage Journey
            </h2>
            <p className="text-muted-foreground text-base mt-6 leading-relaxed font-body font-light">
              Whether it's an intimate getaway, a family celebration, or a moment of solitude amidst nature — 
              let us curate an experience that will linger in your memory forever.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <BookingWidget variant="floating" />
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
