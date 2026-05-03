import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Users, BedDouble, Bath, Star } from "lucide-react";
import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import BookingWidget from "@/components/BookingWidget";
import Footer from "@/components/Footer";

interface Property {
  _id: string;
  name: string;
  tagline: string;
  description: string;
  longDescription: string;
  location: string;
  basePrice: number;
  maxGuests: number;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  amenities: string[];
  highlights: string[];
}

const PropertyDetail = () => {
  const { id } = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayedImageCount, setDisplayedImageCount] = useState(6);
  const [discoveringMore, setDiscoveringMore] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:3001/api/properties/${id}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Property not found');
        }

        const data = await response.json();
        setProperty(data.data);
        setError(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error fetching property';
        setError(message);
        console.error('Error fetching property:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProperty();
    }
  }, [id]);

  const handleDiscoverMore = () => {
    setDiscoveringMore(true);
    // Simulate slight delay for smooth UX
    setTimeout(() => {
      setDisplayedImageCount((prev) => prev + 6);
      setDiscoveringMore(false);
      // Smooth scroll to gallery
      const galleryElement = document.getElementById("gallery-grid");
      if (galleryElement) {
        galleryElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 300);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="font-body text-xl">Loading property...</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-heading text-4xl text-foreground">Property Not Found</h1>
          <p className="text-red-500 mt-2 font-body">{error}</p>
          <Link to="/properties" className="btn-luxury mt-8 inline-block">View All Properties</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Image */}
      <section className="relative h-[70vh]">
        <img
          src={property.images[0]}
          alt={property.name}
          className="w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-primary/40" />
        <div className="absolute inset-0 flex items-end pb-16 px-6 lg:px-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-2">{property.tagline}</p>
            <h1 className="font-heading text-4xl md:text-6xl text-primary-foreground">{property.name}</h1>
            <div className="flex items-center gap-2 mt-3 text-primary-foreground/70">
              <MapPin size={14} />
              <span className="text-sm font-body">{property.location}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="section-padding bg-warm-white">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-4" id="gallery-grid">
          {property.images.slice(0, displayedImageCount).map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className={i === 0 ? "md:col-span-2 md:row-span-2" : ""}
            >
              <img
                src={img}
                alt={`${property.name} gallery ${i + 1}`}
                className="w-full h-full object-cover aspect-[4/3]"
                loading="lazy"
                width={1280}
                height={960}
              />
            </motion.div>
          ))}
        </div>

        {/* Discover More Button */}
        {displayedImageCount < property.images.length && (
          <div className="container mx-auto mt-12 flex justify-center">
            <motion.button
              onClick={handleDiscoverMore}
              disabled={discoveringMore}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="btn-luxury disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {discoveringMore ? "Loading..." : "Discover More"}
            </motion.button>
          </div>
        )}
      </section>

      {/* Details + Booking */}
      <section className="section-padding">
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="font-heading text-3xl text-foreground mb-6">About This Property</h2>
              <p className="text-muted-foreground leading-relaxed font-body text-base">
                {property.longDescription}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10 py-8 border-t border-b border-border">
                <div className="text-center">
                  <BedDouble className="mx-auto text-accent mb-2" size={24} />
                  <p className="text-foreground font-heading text-xl">{property.bedrooms}</p>
                  <p className="text-muted-foreground text-xs uppercase tracking-widest font-body">Bedrooms</p>
                </div>
                <div className="text-center">
                  <Bath className="mx-auto text-accent mb-2" size={24} />
                  <p className="text-foreground font-heading text-xl">{property.bathrooms}</p>
                  <p className="text-muted-foreground text-xs uppercase tracking-widest font-body">Bathrooms</p>
                </div>
                <div className="text-center">
                  <Users className="mx-auto text-accent mb-2" size={24} />
                  <p className="text-foreground font-heading text-xl">{property.maxGuests}</p>
                  <p className="text-muted-foreground text-xs uppercase tracking-widest font-body">Max Guests</p>
                </div>
                <div className="text-center">
                  <Star className="mx-auto text-accent mb-2" size={24} />
                  <p className="text-foreground font-heading text-xl">5.0</p>
                  <p className="text-muted-foreground text-xs uppercase tracking-widest font-body">Rating</p>
                </div>
              </div>

              {/* Amenities */}
              <h3 className="font-heading text-2xl text-foreground mt-10 mb-6">Amenities & Services</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="text-sm text-muted-foreground font-body py-2 border-b border-border">
                    {amenity}
                  </div>
                ))}
              </div>

              {/* Highlights */}
              <h3 className="font-heading text-2xl text-foreground mt-10 mb-6">Highlights</h3>
              <div className="flex flex-wrap gap-3">
                {property.highlights.map((h) => (
                  <span key={h} className="px-4 py-2 bg-secondary text-foreground text-xs uppercase tracking-wider font-body">
                    {h}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-28">
              <div className="text-center mb-6">
                <p className="text-muted-foreground text-xs uppercase tracking-widest font-body">From</p>
                <p className="font-heading text-3xl text-foreground">₹{property.basePrice.toLocaleString()}</p>
                <p className="text-muted-foreground text-xs font-body">per night</p>
              </div>
              <BookingWidget propertyId={property._id} variant="inline" />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PropertyDetail;
