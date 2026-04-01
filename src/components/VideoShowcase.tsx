import { motion } from "framer-motion";

interface VideoShowcaseProps {
  title?: string;
  description?: string;
  embedUrl: string;
}

const VideoShowcase = ({
  title = "Discover Our Heritage",
  description = "Experience the magic of Elysium Hotels & Resorts",
  embedUrl,
}: VideoShowcaseProps) => {
  return (
    <section className="section-padding bg-warm-white">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">Featured</p>
          <h2 className="font-heading text-3xl md:text-4xl text-foreground">{title}</h2>
          <div className="luxury-divider mt-6" />
          {description && (
            <p className="text-muted-foreground text-base mt-6 leading-relaxed font-body font-light max-w-2xl mx-auto">
              {description}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex justify-center"
        >
          <div className="w-full max-w-4xl rounded-lg overflow-hidden shadow-lg">
            <div className="aspect-video">
              <iframe
                width="100%"
                height="100%"
                src={embedUrl}
                title="Elysium Heritage Stay"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default VideoShowcase;
