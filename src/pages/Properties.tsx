import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import Footer from "@/components/Footer";
import { properties } from "@/data/properties";

const Properties = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-16 bg-primary text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">Our Collection</p>
          <h1 className="font-heading text-4xl md:text-6xl text-primary-foreground">Hotels & Resorts</h1>
          <div className="luxury-divider bg-gold mt-6" />
          <p className="text-primary-foreground/60 text-base mt-6 max-w-xl mx-auto font-body font-light px-6">
            Each property in our collection is a heritage treasure, offering a unique window into India's storied past.
          </p>
        </motion.div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {properties.map((property, i) => (
            <PropertyCard key={property.id} property={property} index={i} />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Properties;
