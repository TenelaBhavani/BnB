import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

const HostGetStarted = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGetStarted = () => {
    navigate("/host/listing/new");
  };

  const steps = [
    {
      step: 1,
      title: "Tell us about your place",
      description: "Share some basic info, such as where it is and how many guests can stay.",
      image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop",
    },
    {
      step: 2,
      title: "Make it stand out",
      description: "Add 5 or more photos plus a title and description – we'll help you out.",
      image: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=600&h=400&fit=crop",
    },
    {
      step: 3,
      title: "Finish up and publish",
      description: "Choose a starting price, verify a few details, then publish your listing.",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-primary/5 to-background">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4 md:px-8">
        <motion.div
          className="container mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-3">
            Host with us
          </p>
          <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl text-primary mb-4 leading-tight">
            It's easy to get started on{" "}
            <span className="text-gold">Elysium Hotels & Resorts</span>
          </h1>
          <p className="text-lg md:text-xl text-primary/70 font-body max-w-2xl mx-auto mb-8">
            Start earning by sharing your heritage property with guests from around the world.
          </p>
        </motion.div>
      </section>

      {/* Steps Section */}
      <section className="py-16 px-4 md:px-8">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12">
            {steps.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
              >
                <Card className="h-full border-primary/10 hover:border-gold/30 hover:shadow-lg transition-all duration-300 overflow-hidden">
                  {/* Image */}
                  <div className="relative w-full aspect-video bg-gradient-to-br from-primary/10 to-primary/5 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://via.placeholder.com/600x400?text=Step+${item.step}`;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  </div>

                  {/* Content */}
                  <CardContent className="pt-5 pb-5">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-9 w-9 rounded-full bg-gold/20 border border-gold/30">
                          <span className="text-gold font-heading text-base font-bold">
                            {item.step}
                          </span>
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-heading text-lg text-primary mb-1">
                          {item.title}
                        </h3>
                        <p className="text-primary/60 font-body text-sm leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* CTA Section */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-gold hover:bg-gold/90 text-primary font-heading text-base px-10 py-5 rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300"
            >
              Get Started →
            </Button>
            <p className="text-primary/50 font-body text-sm mt-3">
              Takes about 10 minutes to complete your listing
            </p>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 px-4 md:px-8 bg-primary/5 border-t border-primary/10">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl md:text-4xl text-primary mb-3">
              Why Host with Us
            </h2>
            <p className="text-lg text-primary/60 font-body max-w-2xl mx-auto">
              Join hundreds of heritage property owners earning revenue
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              "Increase your bookings",
              "Full control over pricing",
              "Secure payment system",
              "24/7 support team",
              "Marketing assistance",
              "Easy calendar management",
            ].map((benefit, index) => (
              <motion.div
                key={benefit}
                className="flex items-center gap-3 p-4 rounded-lg bg-background/50 border border-primary/10"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <CheckCircle2 className="text-gold flex-shrink-0" size={22} />
                <span className="text-primary font-body text-sm md:text-base">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HostGetStarted;
