import { useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { properties } from "@/data/properties";

const Booking = () => {
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get("property") || "";
  const initialCheckIn = searchParams.get("checkIn") || "";
  const initialCheckOut = searchParams.get("checkOut") || "";
  const initialGuests = searchParams.get("guests") || "2";

  const [selectedProperty, setSelectedProperty] = useState(propertyId);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(Number(initialGuests));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const property = properties.find((p) => p.id === selectedProperty);

  const { nights, total } = useMemo(() => {
    if (!checkIn || !checkOut || !property) return { nights: 0, total: 0 };
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = Math.max(0, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    return { nights: diff, total: diff * property.pricePerNight };
  }, [checkIn, checkOut, property]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 section-padding text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
            <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">Booking Confirmed</p>
            <h1 className="font-heading text-4xl md:text-5xl text-foreground">Thank You, {name}</h1>
            <div className="luxury-divider mt-6" />
            <p className="text-muted-foreground text-base mt-8 max-w-md mx-auto font-body leading-relaxed">
              Your reservation at {property?.name} has been received. We'll send a confirmation to {email} shortly.
            </p>
            <div className="bg-warm-white border border-border p-8 mt-8 max-w-sm mx-auto text-left">
              <div className="space-y-3 text-sm font-body">
                <div className="flex justify-between"><span className="text-muted-foreground">Property</span><span className="text-foreground">{property?.name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Check-in</span><span className="text-foreground">{checkIn}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Check-out</span><span className="text-foreground">{checkOut}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Guests</span><span className="text-foreground">{guests}</span></div>
                <div className="border-t border-border pt-3 flex justify-between font-heading text-lg">
                  <span>Total</span><span>₹{total.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <Link to="/" className="btn-luxury mt-10 inline-block">Return Home</Link>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-16 bg-primary text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">Reservations</p>
          <h1 className="font-heading text-4xl md:text-5xl text-primary-foreground">Book Your Stay</h1>
          <div className="luxury-divider bg-gold mt-6" />
        </motion.div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto max-w-2xl">
          <form onSubmit={handleSubmit} className="bg-warm-white border border-border p-8 md:p-12">
            <div className="space-y-6">
              <div>
                <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Property</label>
                <select value={selectedProperty} onChange={(e) => setSelectedProperty(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required>
                  <option value="">Select a property</option>
                  {properties.map((p) => (<option key={p.id} value={p.id}>{p.name} — ₹{p.pricePerNight.toLocaleString()}/night</option>))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Check-in</label>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Check-out</label>
                  <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Guests</label>
                <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent">
                  {[1,2,3,4,5,6,7,8].map((n) => (<option key={n} value={n}>{n} {n === 1 ? "Guest" : "Guests"}</option>))}
                </select>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="font-heading text-xl text-foreground mb-4">Guest Information</h3>
              </div>

              <div>
                <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" placeholder="Your full name" required />
              </div>

              <div>
                <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" placeholder="your@email.com" required />
              </div>

              {/* Price Summary */}
              {nights > 0 && property && (
                <div className="bg-secondary p-6 space-y-2">
                  <div className="flex justify-between text-sm font-body text-muted-foreground">
                    <span>₹{property.pricePerNight.toLocaleString()} × {nights} nights</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-heading text-xl text-foreground">
                    <span>Total</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button type="submit" className="btn-luxury-filled w-full justify-center text-sm">
                Confirm Reservation
              </button>
            </div>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Booking;
