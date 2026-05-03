import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const diningImage = "https://media.cntraveler.com/photos/53da60a46dec627b149e66f4/master/pass/hilton-moorea-lagoon-resort-spa-moorea-french-poly--110160-1.jpg";
const heroImage = "https://www.thepinnaclelist.com/wp-content/uploads/2021/04/001-W-Maldives-Luxury-Resort-Fesdu-Island-Maldives.jpg";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative h-[60vh]">
        <img src={heroImage} alt="About Elysium" className="w-full h-full object-cover" width={1920} height={1080} />
        <div className="absolute inset-0 bg-primary/50" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">Est. 1887</p>
            <h1 className="font-heading text-4xl md:text-6xl text-primary-foreground">Our Story</h1>
            <div className="luxury-divider bg-gold mt-6" />
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-warm-white">
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">Our Heritage</p>
            <h2 className="font-heading text-3xl md:text-4xl text-foreground leading-tight">
              A Legacy of Timeless Hospitality
            </h2>
            <div className="luxury-divider mx-0 mt-6" />
            <p className="text-muted-foreground text-base mt-8 leading-relaxed font-body font-light">
              For over a century, the Elysium name has been synonymous with heritage luxury in India's most 
              breathtaking destinations. What began as a single colonial estate in the misty hills of Darjeeling 
              has blossomed into a collection of three extraordinary properties, each preserving the grace and 
              grandeur of a bygone era.
            </p>
            <p className="text-muted-foreground text-base mt-4 leading-relaxed font-body font-light">
              Our philosophy is simple: honour the past while embracing the present. Every creaking floorboard, 
              every hand-painted fresco, every sunset viewed from a colonial verandah tells a story — and we 
              invite you to become part of it.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <img src={diningImage} alt="Heritage dining at Elysium" className="w-full aspect-[4/5] object-cover" loading="lazy" width={1280} height={960} />
          </motion.div>
        </div>
      </section>

      <section className="section-padding bg-primary text-primary-foreground text-center">
        <div className="container mx-auto max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <h2 className="font-heading text-3xl md:text-4xl">Our Promise</h2>
            <div className="luxury-divider bg-gold mt-6" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12">
              {[
                { title: "Authenticity", desc: "Every property is a genuine heritage estate, restored with reverence for its history." },
                { title: "Intimacy", desc: "With no more than ten rooms per property, every guest receives our undivided attention." },
                { title: "Excellence", desc: "From our heritage-trained chefs to our seasoned concierge, excellence is our tradition." },
              ].map((item) => (
                <div key={item.title}>
                  <h3 className="font-heading text-xl text-gold">{item.title}</h3>
                  <p className="text-primary-foreground/60 text-sm mt-3 leading-relaxed font-body">{item.desc}</p>
                </div>
              ))}
            </div>
            <Link to="/booking" className="btn-luxury text-primary-foreground border-gold-light hover:bg-gold hover:text-primary mt-12 inline-block">
              Reserve Your Experience
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
