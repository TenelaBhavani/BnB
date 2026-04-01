import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import type { Property } from "@/data/properties";

interface PropertyCardProps {
  property: Property;
  index: number;
}

const PropertyCard = ({ property, index }: PropertyCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, delay: index * 0.2 }}
    >
      <Link to={`/property/${property.id}`} className="group block">
        <div className="relative overflow-hidden aspect-[4/3]">
          <img
            src={property.images[0]}
            alt={property.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
            width={1280}
            height={960}
          />
          <div className="absolute inset-0 bg-primary/20 group-hover:bg-primary/10 transition-colors duration-500" />
        </div>

        <div className="mt-6 text-center">
          <h3 className="font-heading text-2xl md:text-3xl text-foreground">{property.name}</h3>
          <div className="flex items-center justify-center gap-1.5 mt-2 text-muted-foreground">
            <MapPin size={14} />
            <span className="text-xs uppercase tracking-[0.15em] font-body">{property.location}</span>
          </div>
          <p className="text-muted-foreground text-sm mt-3 max-w-md mx-auto leading-relaxed font-body">
            {property.description}
          </p>
          <p className="mt-4 text-accent text-xs uppercase tracking-[0.2em] font-body group-hover:tracking-[0.3em] transition-all duration-500">
            Discover More →
          </p>
        </div>
      </Link>
    </motion.div>
  );
};

export default PropertyCard;
