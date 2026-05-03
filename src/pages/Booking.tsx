import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import RazorpayPaymentForm from "@/components/RazorpayPaymentForm";
import ApiClient from "@/services/apiClient";
import { createRazorpayOrder, verifyRazorpayPayment, recordPaymentFailure } from "@/hooks/useRazorpay";
import { AlertCircle, CheckCircle, Calendar, Users } from "lucide-react";

interface RoomType {
  _id: string;
  id?: string;
  name: string;
  meal: string;
  maxGuests: number;
  maxInventory: number;
  pricePerNight: number;
  images?: string[];
  image?: string;
}

interface BookingData {
  propertyId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  totalPrice: number;
}

const Booking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL parameters
  const propertyId = searchParams.get("property") || "";
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guestCount = parseInt(searchParams.get("guests") || "2");

  // Step management
  type Step = "rooms" | "guest-info" | "payment" | "confirmation";
  const [step, setStep] = useState<Step>("rooms");

  // Room selection
  const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [roomsLoading, setRoomsLoading] = useState(true);

  // Guest info
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [priceBreakdown, setPriceBreakdown] = useState<any>(null);
  const [totalPrice, setTotalPrice] = useState(0);

  // Payment state
  const [orderId, setOrderId] = useState<string>("");
  const [razorpayKeyId, setRazorpayKeyId] = useState<string>("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Confirmation state
  const [bookingId, setBookingId] = useState<string>("");
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Error handling
  const [error, setError] = useState<string>("");

  // Fetch rooms on mount
  useEffect(() => {
    const fetchRooms = async () => {
      if (!propertyId || !checkIn || !checkOut) {
        setError("Missing booking parameters. Please go back and try again.");
        return;
      }

      try {
        setRoomsLoading(true);
        const res = await fetch(
          `http://localhost:3001/api/rooms?propertyId=${propertyId}`
        );
        const data = await res.json();

        const rooms = data.data.map((r: RoomType) => ({
          ...r,
          id: r._id,
        }));

        setRoomTypes(rooms);
        setError("");
      } catch (err) {
        setError("Failed to load rooms. Please try again.");
        console.error(err);
      } finally {
        setRoomsLoading(false);
      }
    };

    fetchRooms();
  }, [propertyId, checkIn, checkOut]);

  // Image URL helper
  const getImageUrl = (room: RoomType) => {
    if (room.images && room.images.length > 0) {
      return `http://localhost:3001${room.images[0]}`;
    }
    if (room.image) {
      return room.image.startsWith("http")
        ? room.image
        : `http://localhost:3001${room.image}`;
    }
    return "/fallback.jpg";
  };

  // Calculate nights
  const calculateNights = () => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  // Step 1: Select room and proceed to guest info
  const handleSelectRoom = async (roomId: string) => {
    setSelectedRoomId(roomId);
    
    // Calculate price
    const room = roomTypes.find((r) => r.id === roomId);
    if (!room) return;

    const nights = calculateNights();
    const subtotal = room.pricePerNight * nights;
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    setPriceBreakdown({
      roomName: room.name,
      pricePerNight: room.pricePerNight,
      nights,
      subtotal,
      tax,
      total,
    });

    setTotalPrice(total);
    setStep("guest-info");
  };

  // Step 2: Validate guest info and create payment intent
  const handleGuestInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!guestName.trim()) {
      setError("Please enter your name");
      return;
    }
    if (!guestEmail.trim()) {
      setError("Please enter a valid email");
      return;
    }
    if (!guestPhone.trim()) {
      setError("Please enter a phone number");
      return;
    }

    try {
      setPaymentLoading(true);
      setError("");

      // Create a temporary booking first (status: pending)
      const bookingRes = await ApiClient.post<any>("/api/bookings", {
        propertyId,
        roomId: selectedRoomId,
        checkIn,
        checkOut,
        guestCount,
        guestName,
        guestEmail,
        guestPhone,
        totalPrice,
        paymentStatus: "pending",
        status: "pending",
      });

      const newBookingId = bookingRes.data._id;
      setBookingId(newBookingId);

      // Create Razorpay order
      const paymentRes = await createRazorpayOrder(
        newBookingId,
        totalPrice,
        guestEmail,
        guestName
      );

      setOrderId(paymentRes.orderId);
      setRazorpayKeyId(paymentRes.keyId);
      setStep("payment");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to process booking. Please try again.";
      setError(message);
      console.error(err);
    } finally {
      setPaymentLoading(false);
    }
  };

  // Step 3: Handle payment success from Razorpay
  const handlePaymentSuccess = async (razorpayResponse: any) => {
    try {
      setPaymentLoading(true);

      // Verify payment with backend
      const verifyRes = await verifyRazorpayPayment(
        bookingId,
        razorpayResponse.razorpay_payment_id,
        razorpayResponse.razorpay_order_id,
        razorpayResponse.razorpay_signature
      );

      setBookingConfirmed(true);
      setStep("confirmation");
    } catch (err: any) {
      setError("Payment verification failed. Please contact support.");
      console.error(err);
      // Record payment failure
      await recordPaymentFailure(bookingId, err.message);
    } finally {
      setPaymentLoading(false);
    }
  };

  // Handle payment error
  const handlePaymentError = async (error: any) => {
    setError(error.message || "Payment failed. Please try again.");
    await recordPaymentFailure(bookingId, error.message);
  };

  // Step 4: Confirmation view
  const handleReturnHome = () => {
    navigate("/");
  };

  const selectedRoom = roomTypes.find((r) => r.id === selectedRoomId);
  const nights = calculateNights();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex-grow max-w-4xl mx-auto w-full px-6 py-10">
        {/* Step Indicator */}
        <div className="mb-10">
          <div className="flex justify-between items-center mb-2">
            <div
              className={`flex-1 h-1 ${
                step === "rooms" || step === "guest-info" || step === "payment" || step === "confirmation"
                  ? "bg-blue-600"
                  : "bg-gray-300"
              }`}
            />
            <div
              className={`flex-1 mx-2 h-1 ${
                step === "guest-info" || step === "payment" || step === "confirmation"
                  ? "bg-blue-600"
                  : "bg-gray-300"
              }`}
            />
            <div
              className={`flex-1 mx-2 h-1 ${
                step === "payment" || step === "confirmation"
                  ? "bg-blue-600"
                  : "bg-gray-300"
              }`}
            />
            <div
              className={`flex-1 mx-2 h-1 ${
                step === "confirmation" ? "bg-blue-600" : "bg-gray-300"
              }`}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-600 mt-2">
            <span>Room Selection</span>
            <span>Guest Info</span>
            <span>Payment</span>
            <span>Confirmation</span>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-start gap-3">
            <AlertCircle className="mt-0.5 flex-shrink-0" size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Room Selection */}
        {step === "rooms" && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                📅 {new Date(checkIn).toLocaleDateString()} to{" "}
                {new Date(checkOut).toLocaleDateString()} ({nights} night
                {nights !== 1 ? "s" : ""}) • 👥 {guestCount} guest
                {guestCount !== 1 ? "s" : ""}
              </p>
            </div>

            {roomsLoading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-600">Loading available rooms...</p>
              </div>
            ) : roomTypes.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg">
                <p className="text-gray-600">No rooms available for these dates.</p>
                <button
                  onClick={() => navigate("/")}
                  className="mt-4 text-blue-600 hover:underline"
                >
                  Go back and try different dates
                </button>
              </div>
            ) : (
              roomTypes.map((room) => (
                <div
                  key={room.id}
                  className="flex flex-col md:flex-row bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition"
                >
                  {/* Image */}
                  <div className="md:w-1/3 w-full h-64 md:h-auto bg-gray-200">
                    <img
                      src={getImageUrl(room)}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="md:w-2/3 w-full p-6 flex flex-col justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-2">{room.name}</h2>
                      <p className="text-gray-600 mb-1">{room.meal}</p>
                      <p className="text-sm text-green-600 mb-2">
                        ✔ {room.maxInventory} room{room.maxInventory !== 1 ? "s" : ""} available
                      </p>
                      <p className="text-sm text-gray-600">
                        Max {room.maxGuests} guest{room.maxGuests !== 1 ? "s" : ""}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-6">
                      <div>
                        <p className="text-sm text-gray-600">Per night</p>
                        <p className="text-2xl font-bold">₹{room.pricePerNight}</p>
                        <p className="text-xs text-gray-500">
                          Total: ₹{Math.ceil(room.pricePerNight * nights * 1.1)} ({nights} nights)
                        </p>
                      </div>
                      <button
                        onClick={() => handleSelectRoom(room.id!)}
                        className="bg-yellow-600 text-white px-8 py-3 rounded-lg hover:bg-yellow-700 transition font-semibold"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Step 2: Guest Information */}
        {step === "guest-info" && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold mb-6">Your Details</h2>

              {/* Selected Room Summary */}
              {selectedRoom && priceBreakdown && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                  <h3 className="font-semibold mb-3">{selectedRoom.name}</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Check-in</p>
                      <p className="font-semibold">
                        {new Date(checkIn).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Check-out</p>
                      <p className="font-semibold">
                        {new Date(checkOut).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Guests</p>
                      <p className="font-semibold">{guestCount}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Nights</p>
                      <p className="font-semibold">{nights}</p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleGuestInfoSubmit} className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={paymentLoading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-semibold disabled:opacity-50"
                >
                  {paymentLoading ? "Processing..." : "Continue to Payment"}
                </button>
              </form>

              {/* Price Breakdown */}
              {priceBreakdown && (
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h3 className="font-semibold mb-4">Price Breakdown</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>₹{priceBreakdown.pricePerNight} × {priceBreakdown.nights} nights</span>
                      <span>₹{priceBreakdown.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Tax (10%)</span>
                      <span>₹{priceBreakdown.tax.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-gray-300 pt-2 flex justify-between font-bold">
                      <span>Total</span>
                      <span>₹{priceBreakdown.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  setStep("rooms");
                  setSelectedRoomId("");
                }}
                className="w-full mt-4 text-gray-600 hover:text-gray-800 py-2"
              >
                ← Back to Room Selection
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Payment */}
        {step === "payment" && orderId && razorpayKeyId && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow p-8">
              <h2 className="text-2xl font-bold mb-2">Payment</h2>
              <p className="text-gray-600 mb-6">
                Securely pay ₹{totalPrice.toFixed(2)} to complete your booking
              </p>

              <RazorpayPaymentForm
                orderId={orderId}
                amount={totalPrice}
                keyId={razorpayKeyId}
                guestEmail={guestEmail}
                guestName={guestName}
                bookingId={bookingId}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentError={handlePaymentError}
              />

              <button
                onClick={() => setStep("guest-info")}
                className="w-full mt-4 text-gray-600 hover:text-gray-800 py-2"
              >
                ← Back
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {step === "confirmation" && bookingConfirmed && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <CheckCircle className="mx-auto mb-4 text-green-600" size={64} />
              <h2 className="text-3xl font-bold mb-2 text-green-600">
                Booking Confirmed!
              </h2>
              <p className="text-gray-600 mb-6">
                Your booking has been confirmed and a confirmation email has been sent
                to <strong>{guestEmail}</strong>
              </p>

              <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Booking ID</p>
                    <p className="font-mono font-semibold text-lg">{bookingId}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Amount Paid</p>
                    <p className="font-bold text-lg">₹{totalPrice.toFixed(2)}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600 text-sm mb-1">Room Details</p>
                    <p className="font-semibold">{selectedRoom?.name}</p>
                  </div>
                  <div className="col-span-2 flex gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Check-in</p>
                      <p className="font-semibold">
                        {new Date(checkIn).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Check-out</p>
                      <p className="font-semibold">
                        {new Date(checkOut).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-gray-600 mb-6">
                Check your email for booking details and access your bookings anytime
                from your account.
              </p>

              <button
                onClick={handleReturnHome}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                Return Home
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Booking;