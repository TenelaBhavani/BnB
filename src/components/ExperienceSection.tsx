import { motion } from "framer-motion";
import { experiences } from "@/data/properties";

const ExperienceSection = () => {
  return (
    <section className="bg-primary text-primary-foreground section-padding">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">Curated For You</p>
          <h2 className="font-heading text-4xl md:text-5xl">The Elysium Experience</h2>
          <div className="luxury-divider bg-gold mt-6" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {experiences.map((exp, i) => (
            <motion.div
              key={exp.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.15 }}
              className="group"
            >
              <div className="overflow-hidden aspect-[3/4]">
                <img
                  src={exp.image}
                  alt={exp.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  width={1280}
                  height={960}
                />
              </div>
              <h3 className="font-heading text-xl mt-6">{exp.title}</h3>
              <p className="text-primary-foreground/60 text-sm mt-2 leading-relaxed font-body">
                {exp.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
