import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import Footer from "@/components/Footer";

// ✅ IMPORT YOUR LOCAL IMAGES
import lakeside from "@/assets/property-lakeside.jpg";
import mountain from "@/assets/property-mountain.jpg";
import room from "@/assets/property-room.jpg";

interface Property {
  _id: string;
  name: string;
  tagline: string;
  description: string;
  location: string;
  basePrice: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  amenities: string[];
  highlights: string[];
}

const Properties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const response = await fetch("http://localhost:3001/api/properties", {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch properties");
        }

        const data = await response.json();
        setProperties(data.data || []);
        setError(null);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Error fetching properties";
        setError(message);
        console.error("Error fetching properties:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // ✅ MAP DATA + FORCE IMAGES FROM ASSETS
  const displayProperties = properties.map((prop, index) => ({
    id: prop._id,
    name: prop.name,
    tagline: prop.tagline,
    description: prop.description,
    longDescription: prop.description,
    location: prop.location,
    pricePerNight: prop.basePrice,
    maxGuests: prop.maxGuests,
    bedrooms: prop.bedrooms,
    bathrooms: prop.bathrooms,

    // 🔥 FIX: assign images manually from assets
    images: [
      index === 0
        ? room
        : index === 1
        ? mountain
        : lakeside,
    ],

    amenities: prop.amenities,
    highlights: prop.highlights,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-16 bg-primary text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">
            Our Collection
          </p>
          <h1 className="font-heading text-4xl md:text-6xl text-primary-foreground">
            Hotels & Resorts
          </h1>
          <div className="luxury-divider bg-gold mt-6" />
          <p className="text-primary-foreground/60 text-base mt-6 max-w-xl mx-auto font-body font-light px-6">
            Each property in our collection is a heritage treasure, offering a
            unique window into India's storied past.
          </p>
        </motion.div>
      </section>

      <section className="section-padding">
        {loading ? (
          <div className="container mx-auto text-center py-20">
            <p className="text-xl font-body">Loading properties...</p>
          </div>
        ) : error ? (
          <div className="container mx-auto text-center py-20">
            <p className="text-red-500 font-body">Error: {error}</p>
          </div>
        ) : displayProperties.length > 0 ? (
          <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {displayProperties.map((property, i) => (
              <PropertyCard key={property.id} property={property} index={i} />
            ))}
          </div>
        ) : (
          <div className="container mx-auto text-center py-20">
            <p className="text-xl font-body">No properties available</p>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
};

export default Properties;