import { useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Users, Info, CreditCard, Check, Minus, Plus, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { roomTypes, RoomType } from "@/data/rooms";

const languages: Record<string, Record<string, string>> = {
  en: {
    reservations: "Reservations",
    bookYourStay: "Book Your Stay",
    selectDates: "Select your dates to view availability",
    checkIn: "Check-in",
    checkOut: "Check-out",
    bestAvailableRate: "Best Available Rate",
    moreInfo: "More Info",
    room: "Room",
    rateFor: "Rate for",
    night: "Night",
    nights: "Nights",
    taxExclusive: "Tax Exclusive",
    book: "Book",
    guests: "Guests",
    guestInfo: "Guest Information",
    fullName: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    paymentDetails: "Payment Details",
    cardNumber: "Card Number",
    expiry: "Expiry",
    cvv: "CVV",
    nameOnCard: "Name on Card",
    total: "Total",
    payNow: "Pay Now",
    bookingConfirmed: "Booking Confirmed",
    thankYou: "Thank You",
    confirmMsg: "Your reservation has been confirmed. A confirmation email will be sent shortly.",
    returnHome: "Return Home",
    amenities: "Amenities",
  },
  hi: {
    reservations: "आरक्षण",
    bookYourStay: "अपना प्रवास बुक करें",
    selectDates: "उपलब्धता देखने के लिए तिथियाँ चुनें",
    checkIn: "चेक-इन",
    checkOut: "चेक-आउट",
    bestAvailableRate: "सर्वोत्तम उपलब्ध दर",
    moreInfo: "अधिक जानकारी",
    room: "कमरा",
    rateFor: "दर",
    night: "रात",
    nights: "रातें",
    taxExclusive: "कर अतिरिक्त",
    book: "बुक करें",
    guests: "अतिथि",
    guestInfo: "अतिथि जानकारी",
    fullName: "पूरा नाम",
    email: "ईमेल पता",
    phone: "फोन नंबर",
    paymentDetails: "भुगतान विवरण",
    cardNumber: "कार्ड नंबर",
    expiry: "समाप्ति",
    cvv: "CVV",
    nameOnCard: "कार्ड पर नाम",
    total: "कुल",
    payNow: "अभी भुगतान करें",
    bookingConfirmed: "बुकिंग की पुष्टि",
    thankYou: "धन्यवाद",
    confirmMsg: "आपका आरक्षण पुष्टि हो गया है। पुष्टि ईमेल जल्द भेजी जाएगी।",
    returnHome: "होम पर वापस जाएँ",
    amenities: "सुविधाएं",
  },
  fr: {
    reservations: "Réservations",
    bookYourStay: "Réservez Votre Séjour",
    selectDates: "Sélectionnez vos dates pour voir la disponibilité",
    checkIn: "Arrivée",
    checkOut: "Départ",
    bestAvailableRate: "Meilleur Tarif Disponible",
    moreInfo: "Plus d'Infos",
    room: "Chambre",
    rateFor: "Tarif pour",
    night: "Nuit",
    nights: "Nuits",
    taxExclusive: "Hors Taxes",
    book: "Réserver",
    guests: "Invités",
    guestInfo: "Informations Client",
    fullName: "Nom Complet",
    email: "Adresse E-mail",
    phone: "Numéro de Téléphone",
    paymentDetails: "Détails du Paiement",
    cardNumber: "Numéro de Carte",
    expiry: "Expiration",
    cvv: "CVV",
    nameOnCard: "Nom sur la Carte",
    total: "Total",
    payNow: "Payer Maintenant",
    bookingConfirmed: "Réservation Confirmée",
    thankYou: "Merci",
    confirmMsg: "Votre réservation a été confirmée. Un e-mail de confirmation sera envoyé sous peu.",
    returnHome: "Retour à l'Accueil",
    amenities: "Équipements",
  },
  es: {
    reservations: "Reservaciones",
    bookYourStay: "Reserve Su Estancia",
    selectDates: "Seleccione fechas para ver disponibilidad",
    checkIn: "Llegada",
    checkOut: "Salida",
    bestAvailableRate: "Mejor Tarifa Disponible",
    moreInfo: "Más Info",
    room: "Habitación",
    rateFor: "Tarifa por",
    night: "Noche",
    nights: "Noches",
    taxExclusive: "Impuestos No Incluidos",
    book: "Reservar",
    guests: "Huéspedes",
    guestInfo: "Información del Huésped",
    fullName: "Nombre Completo",
    email: "Correo Electrónico",
    phone: "Teléfono",
    paymentDetails: "Detalles de Pago",
    cardNumber: "Número de Tarjeta",
    expiry: "Vencimiento",
    cvv: "CVV",
    nameOnCard: "Nombre en la Tarjeta",
    total: "Total",
    payNow: "Pagar Ahora",
    bookingConfirmed: "Reserva Confirmada",
    thankYou: "Gracias",
    confirmMsg: "Su reserva ha sido confirmada. Recibirá un correo de confirmación en breve.",
    returnHome: "Volver al Inicio",
    amenities: "Comodidades",
  },
};

const langNames: Record<string, string> = { en: "English", hi: "हिन्दी", fr: "Français", es: "Español" };

const Booking = () => {
  const [searchParams] = useSearchParams();
  const [lang, setLang] = useState("en");
  const [langOpen, setLangOpen] = useState(false);
  const [checkIn, setCheckIn] = useState(searchParams.get("checkIn") || "");
  const [checkOut, setCheckOut] = useState(searchParams.get("checkOut") || "");
  const [roomCounts, setRoomCounts] = useState<Record<string, number>>({});
  const [expandedRoom, setExpandedRoom] = useState<string | null>(null);
  const [step, setStep] = useState<"rooms" | "payment" | "confirmed">("rooms");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [nameOnCard, setNameOnCard] = useState("");

  const t = languages[lang];

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const diff = Math.max(0, Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
    return diff;
  }, [checkIn, checkOut]);

  const selectedRooms = roomTypes.filter((r) => (roomCounts[r.id] || 0) > 0);
  const grandTotal = selectedRooms.reduce((sum, r) => sum + r.pricePerNight * (roomCounts[r.id] || 0) * Math.max(1, nights), 0);

  const updateRoomCount = (roomId: string, delta: number) => {
    setRoomCounts((prev) => {
      const room = roomTypes.find((r) => r.id === roomId)!;
      const current = prev[roomId] || 0;
      const next = Math.max(0, Math.min(room.maxRooms, current + delta));
      return { ...prev, [roomId]: next };
    });
  };

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("confirmed");
  };

  if (step === "confirmed") {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 section-padding text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-accent/20 flex items-center justify-center">
              <Check size={32} className="text-accent" />
            </div>
            <p className="text-accent text-xs uppercase tracking-[0.3em] font-body mb-4">{t.bookingConfirmed}</p>
            <h1 className="font-heading text-4xl md:text-5xl text-foreground">{t.thankYou}, {name}</h1>
            <div className="luxury-divider mt-6" />
            <p className="text-muted-foreground text-base mt-8 max-w-md mx-auto font-body leading-relaxed">{t.confirmMsg}</p>
            <div className="bg-warm-white border border-border p-8 mt-8 max-w-md mx-auto text-left space-y-3">
              {selectedRooms.map((r) => (
                <div key={r.id} className="flex justify-between text-sm font-body">
                  <span className="text-muted-foreground">{r.name} ({r.meal}) × {roomCounts[r.id]}</span>
                  <span className="text-foreground">₹{(r.pricePerNight * (roomCounts[r.id] || 0) * Math.max(1, nights)).toLocaleString()}</span>
                </div>
              ))}
              <div className="border-t border-border pt-3 flex justify-between font-heading text-xl text-foreground">
                <span>{t.total}</span><span>₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>
            <Link to="/" className="btn-luxury mt-10 inline-block">{t.returnHome}</Link>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Language Switcher */}
      <div className="fixed top-20 right-4 z-40">
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-3 py-2 text-xs font-body uppercase tracking-wider border border-primary hover:bg-forest-light transition-colors"
          >
            <Globe size={14} />
            <span>{langNames[lang]}</span>
            <ChevronDown size={12} className={`transition-transform ${langOpen ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence>
            {langOpen && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute top-full right-0 mt-1 bg-background border border-border shadow-lg min-w-[140px]"
              >
                {Object.entries(langNames).map(([code, label]) => (
                  <button
                    key={code}
                    onClick={() => { setLang(code); setLangOpen(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-body transition-colors ${
                      lang === code ? "bg-accent/10 text-accent" : "text-foreground hover:bg-secondary"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Header */}
      <section className="pt-32 pb-16 bg-primary text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="text-gold text-xs uppercase tracking-[0.3em] font-body mb-4">{t.reservations}</p>
          <h1 className="font-heading text-4xl md:text-5xl text-primary-foreground">{t.bookYourStay}</h1>
          <div className="luxury-divider bg-gold mt-6" />
        </motion.div>
      </section>

      {/* Date Selector */}
      <section className="bg-secondary py-6">
        <div className="container mx-auto flex flex-wrap justify-center items-end gap-6 px-6">
          <div>
            <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.checkIn}</label>
            <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.checkOut}</label>
            <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" />
          </div>
          {nights > 0 && (
            <span className="text-accent font-body text-sm pb-3">{nights} {nights === 1 ? t.night : t.nights}</span>
          )}
        </div>
      </section>

      <AnimatePresence mode="wait">
        {step === "rooms" && (
          <motion.section key="rooms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="section-padding">
            <div className="container mx-auto max-w-5xl space-y-8">
              {roomTypes.map((room, i) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  index={i}
                  count={roomCounts[room.id] || 0}
                  nights={nights}
                  expanded={expandedRoom === room.id}
                  onToggleExpand={() => setExpandedRoom(expandedRoom === room.id ? null : room.id)}
                  onUpdateCount={(d) => updateRoomCount(room.id, d)}
                  t={t}
                />
              ))}

              {selectedRooms.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-warm-white border border-border p-8">
                  <div className="space-y-3">
                    {selectedRooms.map((r) => (
                      <div key={r.id} className="flex justify-between text-sm font-body">
                        <span className="text-muted-foreground">{r.name} ({r.meal}) × {roomCounts[r.id]} {t.room}</span>
                        <span className="text-foreground">₹{(r.pricePerNight * roomCounts[r.id] * Math.max(1, nights)).toLocaleString()}</span>
                      </div>
                    ))}
                    <div className="border-t border-border pt-3 flex justify-between font-heading text-2xl text-foreground">
                      <span>{t.total}</span><span>₹{grandTotal.toLocaleString()}</span>
                    </div>
                    <p className="text-muted-foreground text-xs font-body">{t.taxExclusive}</p>
                  </div>
                  <button
                    onClick={() => setStep("payment")}
                    className="btn-luxury-filled w-full justify-center text-sm mt-6"
                  >
                    {t.book}
                  </button>
                </motion.div>
              )}
            </div>
          </motion.section>
        )}

        {step === "payment" && (
          <motion.section key="payment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="section-padding">
            <div className="container mx-auto max-w-2xl">
              <form onSubmit={handlePayment} className="bg-warm-white border border-border p-8 md:p-12 space-y-6">
                <div>
                  <h3 className="font-heading text-xl text-foreground mb-4">{t.guestInfo}</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.fullName}</label>
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.email}</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.phone}</label>
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CreditCard size={18} className="text-accent" />
                    <h3 className="font-heading text-xl text-foreground">{t.paymentDetails}</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.cardNumber}</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim())}
                        maxLength={19}
                        placeholder="1234 5678 9012 3456"
                        className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent tracking-widest"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.expiry}</label>
                        <input type="text" value={expiry} onChange={(e) => setExpiry(e.target.value)} maxLength={5} placeholder="MM/YY" className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.cvv}</label>
                        <input type="password" value={cvv} onChange={(e) => setCvv(e.target.value)} maxLength={4} placeholder="•••" className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">{t.nameOnCard}</label>
                        <input type="text" value={nameOnCard} onChange={(e) => setNameOnCard(e.target.value)} className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent" required />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-secondary p-6 space-y-2">
                  {selectedRooms.map((r) => (
                    <div key={r.id} className="flex justify-between text-sm font-body text-muted-foreground">
                      <span>{r.name} ({r.meal}) × {roomCounts[r.id]}</span>
                      <span>₹{(r.pricePerNight * roomCounts[r.id] * Math.max(1, nights)).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="border-t border-border pt-2 flex justify-between font-heading text-xl text-foreground">
                    <span>{t.total}</span><span>₹{grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <button type="submit" className="btn-luxury-filled w-full justify-center text-sm">
                  <CreditCard size={16} className="mr-2" /> {t.payNow} — ₹{grandTotal.toLocaleString()}
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

const RoomCard = ({
  room,
  index,
  count,
  nights,
  expanded,
  onToggleExpand,
  onUpdateCount,
  t,
}: {
  room: RoomType;
  index: number;
  count: number;
  nights: number;
  expanded: boolean;
  onToggleExpand: () => void;
  onUpdateCount: (d: number) => void;
  t: Record<string, string>;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    className="border border-border bg-card overflow-hidden"
  >
    <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-0">
      <div className="relative h-56 md:h-full">
        <img src={room.image} alt={room.name} className="w-full h-full object-cover" loading="lazy" width={280} height={280} />
      </div>
      <div className="p-6 md:p-8">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <h3 className="font-heading text-xl text-foreground">{room.name}</h3>
            <p className="text-accent text-xs uppercase tracking-[0.15em] font-body mt-1">{room.meal}</p>
          </div>
          <button onClick={onToggleExpand} className="text-accent text-xs font-body uppercase tracking-wider flex items-center gap-1 hover:text-foreground transition-colors">
            <Info size={14} /> {t.moreInfo}
          </button>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <p className="text-muted-foreground text-sm font-body mt-4 leading-relaxed">{room.description}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {room.amenities.map((a) => (
                  <span key={a} className="text-[10px] uppercase tracking-wider font-body text-accent bg-accent/10 px-2 py-1">{a}</span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap items-end justify-between mt-6 gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-muted-foreground text-xs font-body">
              <Users size={14} /> {room.maxGuests} {t.guests}
            </div>
            <span className="text-muted-foreground text-xs font-body">{t.bestAvailableRate}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between mt-4 pt-4 border-t border-border gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground font-body uppercase tracking-wider">{t.room}</span>
            <div className="flex items-center border border-border">
              <button onClick={() => onUpdateCount(-1)} className="p-2 text-muted-foreground hover:text-foreground transition-colors"><Minus size={14} /></button>
              <span className="w-8 text-center text-sm font-body text-foreground">{count}</span>
              <button onClick={() => onUpdateCount(1)} className="p-2 text-muted-foreground hover:text-foreground transition-colors"><Plus size={14} /></button>
            </div>
          </div>
          <div className="text-right">
            <p className="font-heading text-2xl text-foreground">INR {room.pricePerNight.toLocaleString()}</p>
            <p className="text-muted-foreground text-[10px] font-body uppercase tracking-wider">
              {t.rateFor} 1 {t.night} • {t.taxExclusive}
            </p>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

export default Booking;
