import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Users } from "lucide-react";

interface Property {
  _id: string;
  name: string;
}

interface BookingWidgetProps {
  propertyId?: string;
  variant?: "inline" | "floating";
}

const BookingWidget = ({ propertyId, variant = "floating" }: BookingWidgetProps) => {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [selectedProperty, setSelectedProperty] = useState(propertyId || "");

  // Fetch properties on mount
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/properties', {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setProperties(data.data || []);
        }
      } catch (err) {
        console.error('Error fetching properties:', err);
      }
    };

    fetchProperties();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Store the selected property ID in sessionStorage for the booking page
    if (selectedProperty) {
      sessionStorage.setItem('selectedPropertyId', selectedProperty);
    }
    const params = new URLSearchParams({
      property: selectedProperty,
      checkIn,
      checkOut,
      guests: guests.toString(),
    });
    navigate(`/booking?${params.toString()}`);
  };

  const isInline = variant === "inline";

  return (
    <form
      onSubmit={handleSubmit}
      className={`${isInline ? "bg-warm-white p-8 border border-border" : "bg-warm-white/95 backdrop-blur-sm p-8 shadow-xl border border-border"}`}
    >
      <h3 className="font-heading text-xl mb-6 text-foreground">Reserve Your Stay</h3>

      {!propertyId && (
        <div className="mb-4">
          <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">Property</label>
          <select
            value={selectedProperty}
            onChange={(e) => setSelectedProperty(e.target.value)}
            className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent"
            required
          >
            <option value="">Select a property</option>
            {properties.map((p) => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">
            <Calendar size={12} className="inline mr-1" /> Check-in
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent"
            required
          />
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">
            <Calendar size={12} className="inline mr-1" /> Check-out
          </label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent"
            required
          />
        </div>
      </div>

      <div className="mb-6">
        <label className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-body block mb-2">
          <Users size={12} className="inline mr-1" /> Guests
        </label>
        <select
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="w-full border border-border bg-background p-3 text-sm font-body text-foreground focus:outline-none focus:border-accent"
        >
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>{n} {n === 1 ? "Guest" : "Guests"}</option>
          ))}
        </select>
      </div>

      <button type="submit" className="btn-luxury-filled w-full justify-center">
        Check Availability
      </button>
    </form>
  );
};

export default BookingWidget;
