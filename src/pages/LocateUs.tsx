import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Phone, Mail, Clock, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Location {
  id: string;
  city: string;
  country: string;
  region: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  image: string;
  description: string;
  mapUrl: string;
}

const locations: Location[] = [
  {
    id: "darjeeling",
    city: "Darjeeling",
    country: "India",
    region: "Asia",
    address: "The Heritage Manor, 14 Cart Road, Darjeeling, West Bengal 734101",
    phone: "+91 354 225 4000",
    email: "darjeeling@elysiumhotels.com",
    hours: "24 hours • Check-in 2:00 PM",
    image: "https://images.pexels.com/photos/1506905/pexels-photo-1506905.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
    description: "Our flagship heritage property nestled among the rolling tea gardens of Darjeeling, with panoramic views of the Kanchenjunga range.",
    mapUrl: "https://maps.google.com/?q=Darjeeling",
  },
  {
    id: "paris",
    city: "Paris",
    country: "France",
    region: "Europe",
    address: "42 Avenue Montaigne, 75008 Paris, France",
    phone: "+33 1 47 23 55 00",
    email: "paris@elysiumhotels.com",
    hours: "24 hours • Check-in 3:00 PM",
    image: "https://images.pexels.com/photos/1502602/pexels-photo-1502602.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
    description: "An exquisite Haussmann-era mansion on the famed Avenue Montaigne, steps from the Champs-Élysées and haute couture.",
    mapUrl: "https://maps.google.com/?q=Avenue+Montaigne+Paris",
  },
  {
    id: "kyoto",
    city: "Kyoto",
    country: "Japan",
    region: "Asia",
    address: "Higashiyama-ku, Kyoto 605-0862, Japan",
    phone: "+81 75 541 3000",
    email: "kyoto@elysiumhotels.com",
    hours: "24 hours • Check-in 3:00 PM",
    image: "https://images.pexels.com/photos/2098586/pexels-photo-2098586.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
    description: "A serene ryokan-inspired retreat in historic Higashiyama, surrounded by ancient temples, bamboo groves, and traditional gardens.",
    mapUrl: "https://maps.google.com/?q=Higashiyama+Kyoto",
  },
  {
    id: "santorini",
    city: "Santorini",
    country: "Greece",
    region: "Europe",
    address: "Oia, Santorini 847 02, Greece",
    phone: "+30 22860 71 100",
    email: "santorini@elysiumhotels.com",
    hours: "24 hours • Check-in 2:00 PM",
    image: "https://images.pexels.com/photos/2070570/pexels-photo-2070570.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
    description: "Perched on the caldera cliffs of Oia, offering uninterrupted Aegean sunsets and infinity pool overlooking the volcanic islands.",
    mapUrl: "https://maps.google.com/?q=Oia+Santorini",
  },
  {
    id: "cape-town",
    city: "Cape Town",
    country: "South Africa",
    region: "Africa",
    address: "Victoria & Alfred Waterfront, Cape Town 8001, South Africa",
    phone: "+27 21 410 7000",
    email: "capetown@elysiumhotels.com",
    hours: "24 hours • Check-in 2:00 PM",
    image: "https://images.pexels.com/photos/1680140/pexels-photo-1680140.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
    description: "A waterfront estate at the foot of Table Mountain, blending Cape Dutch architecture with contemporary luxury.",
    mapUrl: "https://maps.google.com/?q=V%26A+Waterfront+Cape+Town",
  },
  {
    id: "new-york",
    city: "New York",
    country: "USA",
    region: "Americas",
    address: "768 Fifth Avenue, New York, NY 10019, USA",
    phone: "+1 212 759 3000",
    email: "newyork@elysiumhotels.com",
    hours: "24 hours • Check-in 3:00 PM",
    image: "https://images.pexels.com/photos/1608139/pexels-photo-1608139.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop",
    description: "A gilded-age landmark overlooking Central Park, offering old-world grandeur in the heart of Manhattan.",
    mapUrl: "https://maps.google.com/?q=Fifth+Avenue+New+York",
  },
];

const regions = ["All", "Asia", "Europe", "Africa", "Americas"];

const LocateUs = () => {
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const filtered = selectedRegion === "All"
    ? locations
    : locations.filter((l) => l.region === selectedRegion);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-16 bg-primary text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">Worldwide</p>
          <h1 className="font-heading text-4xl md:text-5xl text-primary-foreground">Locate Us</h1>
          <div className="luxury-divider bg-gold mt-6" />
          <p className="text-primary-foreground/60 font-body text-sm mt-4">Our heritage properties across the globe</p>
        </motion.div>
      </section>

      {/* Region Filter */}
      <section className="py-8 bg-secondary">
        <div className="container mx-auto flex justify-center gap-4 flex-wrap px-6">
          {regions.map((r) => (
            <button
              key={r}
              onClick={() => setSelectedRegion(r)}
              className={`px-6 py-2 text-xs uppercase tracking-[0.2em] font-body transition-all duration-300 border ${
                selectedRegion === r
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-foreground border-border hover:border-accent"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </section>

      {/* Locations Grid */}
      <section className="section-padding">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filtered.map((loc, i) => (
                <motion.div
                  key={loc.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="group cursor-pointer border border-border bg-card overflow-hidden"
                  onClick={() => setSelectedLocation(loc)}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={loc.image}
                      alt={`${loc.city}, ${loc.country}`}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                      width={800}
                      height={500}
                    />
                    <div className="absolute inset-0 bg-primary/20 group-hover:bg-primary/10 transition-colors duration-500" />
                    <div className="absolute bottom-4 left-4">
                      <span className="bg-primary/80 backdrop-blur-sm text-primary-foreground px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-body">
                        {loc.region}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-heading text-2xl text-foreground">{loc.city}</h3>
                    <p className="text-accent text-xs uppercase tracking-[0.15em] font-body mt-1">{loc.country}</p>
                    <p className="text-muted-foreground text-sm font-body mt-3 leading-relaxed line-clamp-2">
                      {loc.description}
                    </p>
                    <div className="flex items-center gap-2 mt-4 text-accent text-xs font-body uppercase tracking-wider">
                      <span>View Details</span>
                      <ChevronRight size={14} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Location Detail Modal */}
      <AnimatePresence>
        {selectedLocation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/60 backdrop-blur-sm"
            onClick={() => setSelectedLocation(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              className="bg-background border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-64">
                <img src={selectedLocation.image} alt={selectedLocation.city} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />
                <button
                  onClick={() => setSelectedLocation(null)}
                  className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-primary/60 text-primary-foreground hover:bg-primary transition-colors"
                >
                  ✕
                </button>
                <div className="absolute bottom-6 left-6">
                  <h2 className="font-heading text-3xl text-primary-foreground">{selectedLocation.city}</h2>
                  <p className="text-gold text-xs uppercase tracking-[0.2em] font-body mt-1">{selectedLocation.country}</p>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <p className="text-muted-foreground font-body leading-relaxed">{selectedLocation.description}</p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin size={18} className="text-accent mt-0.5 shrink-0" />
                    <span className="text-foreground font-body text-sm">{selectedLocation.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-accent shrink-0" />
                    <span className="text-foreground font-body text-sm">{selectedLocation.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-accent shrink-0" />
                    <span className="text-foreground font-body text-sm">{selectedLocation.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock size={18} className="text-accent shrink-0" />
                    <span className="text-foreground font-body text-sm">{selectedLocation.hours}</span>
                  </div>
                </div>
                <a
                  href={selectedLocation.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury-filled inline-flex items-center gap-2"
                >
                  <MapPin size={14} /> Open in Maps
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default LocateUs;
