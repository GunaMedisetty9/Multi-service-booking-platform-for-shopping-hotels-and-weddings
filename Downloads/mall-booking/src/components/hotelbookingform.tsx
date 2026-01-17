"use client";

import { useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type Room = {
  type: string;
  capacity: number;
  ratePerNight: number;
};

type Hotel = {
  id: number;
  name: string;
  location: string;
  rooms: Room[];
  amenities: string[];
};

const HOTELS: Hotel[] = [
  {
    id: 1,
    name: "Taj Hotel",
    location: "Downtown",
    rooms: [
      { type: "Standard", capacity: 2, ratePerNight: 8000 },
      { type: "Deluxe", capacity: 2, ratePerNight: 15000 },
      { type: "Suite", capacity: 4, ratePerNight: 25000 },
      { type: "Presidential", capacity: 6, ratePerNight: 50000 },
    ],
    amenities: ["WiFi", "AC", "TV", "Gym", "Restaurant"],
  },
  {
    id: 2,
    name: "ITC Grand Central",
    location: "Business District",
    rooms: [
      { type: "Single", capacity: 1, ratePerNight: 6000 },
      { type: "Double", capacity: 2, ratePerNight: 12000 },
      { type: "Deluxe", capacity: 3, ratePerNight: 18000 },
      { type: "Suite", capacity: 4, ratePerNight: 30000 },
    ],
    amenities: ["WiFi", "AC", "Parking", "Spa", "Conference Room"],
  },
  {
    id: 3,
    name: "Oberoi Hotel",
    location: "Lakefront",
    rooms: [
      { type: "Standard", capacity: 2, ratePerNight: 7000 },
      { type: "Superior", capacity: 2, ratePerNight: 11000 },
      { type: "Luxury", capacity: 3, ratePerNight: 20000 },
      { type: "Royal", capacity: 5, ratePerNight: 45000 },
    ],
    amenities: ["WiFi", "AC", "Pool", "Spa", "Lake View"],
  },
];

function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  const a = new Date(checkIn);
  const b = new Date(checkOut);
  const diff = b.getTime() - a.getTime();
  if (Number.isNaN(diff)) return 0;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function HotelBookingForm() {
  const [selectedHotelId, setSelectedHotelId] = useState<number | null>(null);
  const [roomType, setRoomType] = useState<string>("");
  const [checkInDate, setCheckInDate] = useState<string>("");
  const [checkOutDate, setCheckOutDate] = useState<string>("");
  const [guests, setGuests] = useState<number>(1);
  const [specialRequests, setSpecialRequests] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const selectedHotel = useMemo(
    () => HOTELS.find((h) => h.id === selectedHotelId) || null,
    [selectedHotelId]
  );

  const selectedRoom = useMemo(() => {
    if (!selectedHotel || !roomType) return null;
    return selectedHotel.rooms.find((r) => r.type === roomType) || null;
  }, [selectedHotel, roomType]);

  const nights = nightsBetween(checkInDate, checkOutDate);

  const suggestedRoomType = useMemo(() => {
    if (!selectedHotel) return "";
    const fit = selectedHotel.rooms.find((r) => r.capacity >= guests);
    return fit?.type || "";
  }, [selectedHotel, guests]);

  const totalAmount = selectedRoom ? selectedRoom.ratePerNight * nights : 0;

  const isValid = () => {
    if (!selectedHotel) return false;
    if (!checkInDate || !checkOutDate) return false;
    if (new Date(checkOutDate) <= new Date(checkInDate)) return false;
    if (!roomType) return false;
    if (!selectedRoom) return false;
    if (guests < 1) return false;
    if (guests > selectedRoom.capacity) return false;
    if (nights < 1) return false;
    return true;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!isValid()) {
        setError("Please fill all fields correctly.");
        return;
      }

      const userId = "3037f4ee-d573-4d42-b049-11dfff0999f2"; // MVP dummy user

      const serviceName = `${selectedHotel!.name} - ${roomType} Room`;

      const { error: insertError } = await supabase.from("bookings").insert({
        user_id: userId,
        service_type: "hotel",
        service_name: serviceName,
        booking_date: checkInDate, // using check-in as booking_date (Option A)
        quantity: nights, // nights
        amount: totalAmount,
        status: "pending",
        special_requests:
          `Guests: ${guests}. Checkout: ${checkOutDate}. ` +
          (specialRequests ? `Notes: ${specialRequests}` : ""),
      });

      if (insertError) {
        setError(`Booking failed: ${insertError.message}`);
        return;
      }

      setSuccess(true);
      setSelectedHotelId(null);
      setRoomType("");
      setCheckInDate("");
      setCheckOutDate("");
      setGuests(1);
      setSpecialRequests("");

      setTimeout(() => setSuccess(false), 2500);
    } catch {
      setError("Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏨</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Book a Hotel
          </h1>
          <p className="text-gray-600">Choose hotel, dates, room type and confirm.</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 rounded-lg">
            ✅ Hotel booking created successfully.
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg">
            ❌ {error}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Hotel */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Select Hotel
              </label>
              <div className="space-y-2">
                {HOTELS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setSelectedHotelId(h.id);
                      setRoomType("");
                    }}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      selectedHotelId === h.id
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="font-semibold text-gray-900">{h.name}</div>
                    <div className="text-sm text-gray-600">📍 {h.location}</div>
                    <div className="text-xs text-blue-600 mt-1">
                      {h.amenities.join(" • ")}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Check-in
                </label>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Check-out
                </label>
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  min={checkInDate || new Date().toISOString().split("T")[0]}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {checkInDate && checkOutDate && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm text-blue-800 font-semibold">
                📅 Nights: {nights}
              </div>
            )}

            {/* Guests */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Guests
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-lg"
                >
                  −
                </button>
                <span className="text-3xl font-bold text-blue-600 w-12 text-center">
                  {guests}
                </span>
                <button
                  type="button"
                  onClick={() => setGuests((g) => g + 1)}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-lg"
                >
                  +
                </button>
              </div>
            </div>

            {/* Room type */}
            {selectedHotel && (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-semibold text-gray-900">
                    Room Type
                  </label>
                  {suggestedRoomType && !roomType && (
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                      Suggested: {suggestedRoomType}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {selectedHotel.rooms.map((r) => {
                    const disabled = r.capacity < guests;
                    return (
                      <button
                        key={r.type}
                        type="button"
                        disabled={disabled}
                        onClick={() => setRoomType(r.type)}
                        className={`p-4 rounded-lg border-2 text-left transition-all ${
                          roomType === r.type
                            ? "border-blue-600 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300"
                        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                      >
                        <div className="font-semibold text-gray-900">{r.type}</div>
                        <div className="text-xs text-gray-600">
                          👥 {r.capacity} guests
                        </div>
                        <div className="text-sm text-blue-600 font-medium">
                          ₹{r.ratePerNight}/night
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedRoom && guests > selectedRoom.capacity && (
                  <p className="mt-2 text-xs text-red-600">
                    ⚠️ Selected room capacity is {selectedRoom.capacity}.
                  </p>
                )}
              </div>
            )}

            {/* Special requests */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Special Requests (Optional)
              </label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Non-smoking, late checkout, etc..."
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:outline-none resize-none"
              />
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border-2 border-blue-200">
              <div className="space-y-2 text-gray-700">
                <div className="flex justify-between">
                  <span>Hotel:</span>
                  <span className="font-semibold">{selectedHotel?.name || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Room:</span>
                  <span className="font-semibold">{roomType || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nights:</span>
                  <span className="font-semibold">{nights}</span>
                </div>
                <div className="border-t-2 border-blue-200 pt-2 flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total:</span>
                  <span className="text-3xl font-bold text-blue-600">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !isValid()}
              className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                loading || !isValid()
                  ? "bg-gray-400 cursor-not-allowed text-gray-600"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl"
              }`}
            >
              {loading ? "Processing..." : "Confirm Hotel Booking"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
