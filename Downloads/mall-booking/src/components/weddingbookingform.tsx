"use client";

import { useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

type Venue = {
  id: number;
  name: string;
  capacity: number;
  basePrice: number;
};

type WeddingPackage = {
  id: number;
  name: string;
  pricePerGuest: number;
  services: string[];
  color: string;
};

type Addon = {
  id: number;
  name: string;
  price: number;
};

const VENUES: Venue[] = [
  { id: 1, name: "Palace Convention Center", capacity: 2000, basePrice: 150000 },
  { id: 2, name: "Riverside Resort", capacity: 1000, basePrice: 100000 },
  { id: 3, name: "Grand Ballroom", capacity: 500, basePrice: 80000 },
  { id: 4, name: "Heritage Garden", capacity: 300, basePrice: 60000 },
];

const PACKAGES: WeddingPackage[] = [
  {
    id: 1,
    name: "Gold",
    pricePerGuest: 1200,
    services: ["Catering", "Basic Decoration", "Seating Arrangement"],
    color: "from-yellow-400 to-yellow-600",
  },
  {
    id: 2,
    name: "Silver",
    pricePerGuest: 1800,
    services: ["Premium Catering", "Decoration", "Photography", "Sound System"],
    color: "from-slate-400 to-slate-600",
  },
  {
    id: 3,
    name: "Platinum",
    pricePerGuest: 2500,
    services: [
      "5-Star Catering",
      "Premium Decoration",
      "Photography + Video",
      "Sound & Lighting",
      "Event Coordinator",
      "Valet Parking",
    ],
    color: "from-blue-400 to-purple-600",
  },
];

const ADDONS: Addon[] = [
  { id: 1, name: "Fireworks Display", price: 50000 },
  { id: 2, name: "Live Band", price: 75000 },
  { id: 3, name: "DJ + Dance Floor", price: 40000 },
  { id: 4, name: "Flower Arrangements", price: 30000 },
  { id: 5, name: "Cake Ceremony Setup", price: 15000 },
  { id: 6, name: "Photobooth", price: 25000 },
];

export default function WeddingBookingForm() {
  const [venueId, setVenueId] = useState<number | null>(null);
  const [packageId, setPackageId] = useState<number | null>(null);
  const [eventDate, setEventDate] = useState<string>("");
  const [guests, setGuests] = useState<number>(200);
  const [vegPercent, setVegPercent] = useState<number>(30);
  const [addonIds, setAddonIds] = useState<number[]>([]);
  const [specialRequests, setSpecialRequests] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const selectedVenue = useMemo(
    () => VENUES.find((v) => v.id === venueId) || null,
    [venueId]
  );
  const selectedPackage = useMemo(
    () => PACKAGES.find((p) => p.id === packageId) || null,
    [packageId]
  );

  const addonsCost = useMemo(() => {
    return addonIds.reduce((sum, id) => sum + (ADDONS.find((a) => a.id === id)?.price || 0), 0);
  }, [addonIds]);

  const packageCost = selectedPackage ? selectedPackage.pricePerGuest * guests : 0;
  const venueCost = selectedVenue ? selectedVenue.basePrice : 0;
  const totalAmount = packageCost + venueCost + addonsCost;

  const venueValid = selectedVenue ? guests <= selectedVenue.capacity : true;

  const toggleAddon = (id: number) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const isValid = () => {
    if (!selectedVenue) return false;
    if (!selectedPackage) return false;
    if (!eventDate) return false;
    if (new Date(eventDate) <= new Date()) return false;
    if (guests < 50) return false;
    if (!venueValid) return false;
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
      const serviceName = `${selectedVenue!.name} - ${selectedPackage!.name} Package`;

      const addonsList = addonIds
        .map((id) => ADDONS.find((a) => a.id === id)?.name)
        .filter(Boolean)
        .join(", ");

      const special =
        `Guests: ${guests}. Veg: ${vegPercent}%. ` +
        `Addons: ${addonsList || "None"}. ` +
        (specialRequests ? `Notes: ${specialRequests}` : "");

      const { error: insertError } = await supabase.from("bookings").insert({
        user_id: userId,
        service_type: "wedding",
        service_name: serviceName,
        booking_date: eventDate,
        quantity: guests, // guest count
        amount: totalAmount,
        status: "pending",
        special_requests: special,
      });

      if (insertError) {
        setError(`Booking failed: ${insertError.message}`);
        return;
      }

      setSuccess(true);
      setVenueId(null);
      setPackageId(null);
      setEventDate("");
      setGuests(200);
      setVegPercent(30);
      setAddonIds([]);
      setSpecialRequests("");

      setTimeout(() => setSuccess(false), 2500);
    } catch {
      setError("Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">💍</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Book a Wedding Package
          </h1>
          <p className="text-gray-600">Choose venue, package, guests, and addons.</p>
        </div>

        {success && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 rounded-lg">
            ✅ Wedding booking created successfully.
          </div>
        )}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg">
            ❌ {error}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <form onSubmit={onSubmit} className="space-y-6">
            {/* Venue */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Select Venue
              </label>
              <div className="space-y-2">
                {VENUES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVenueId(v.id)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      venueId === v.id
                        ? "border-rose-600 bg-rose-50"
                        : "border-gray-200 hover:border-rose-300"
                    }`}
                  >
                    <div className="font-semibold text-gray-900">{v.name}</div>
                    <div className="text-sm text-gray-600">
                      👥 Capacity: {v.capacity} | 💰 Base: ₹{v.basePrice.toLocaleString("en-IN")}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Package */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Select Package
              </label>
              <div className="grid md:grid-cols-3 gap-4">
                {PACKAGES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPackageId(p.id)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      packageId === p.id
                        ? "border-gray-900 bg-gray-50"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <div
                      className={`bg-gradient-to-r ${p.color} text-white p-3 rounded-lg mb-3 text-center font-bold`}
                    >
                      {p.name}
                    </div>
                    <div className="text-2xl font-bold text-rose-600 mb-2">
                      ₹{p.pricePerGuest}/guest
                    </div>
                    <div className="text-xs text-gray-600 space-y-1">
                      {p.services.map((s, i) => (
                        <div key={i}>✓ {s}</div>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Wedding Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-rose-600 focus:outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">📅 Book at least 1 day in advance</p>
            </div>

            {/* Guests */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-semibold text-gray-900">
                  Guest Count
                </label>
                {!venueValid && (
                  <span className="text-xs text-red-600">⚠️ Exceeds venue capacity</span>
                )}
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.max(50, g - 10))}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-lg"
                >
                  −
                </button>
                <span className="text-3xl font-bold text-rose-600 w-24 text-center">
                  {guests}
                </span>
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.min(selectedVenue?.capacity ?? g + 10, g + 10))}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-lg"
                >
                  +
                </button>
              </div>
            </div>

            {/* Vegetarian % */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-semibold text-gray-900">
                  Vegetarian Guests %
                </label>
                <span className="text-xl font-bold text-green-600">{vegPercent}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={vegPercent}
                onChange={(e) => setVegPercent(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg"
              />
            </div>

            {/* Addons */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Add-ons (Optional)
              </label>
              <div className="grid md:grid-cols-2 gap-3">
                {ADDONS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleAddon(a.id)}
                    className={`p-3 rounded-lg border-2 text-left transition-all ${
                      addonIds.includes(a.id)
                        ? "border-rose-600 bg-rose-50"
                        : "border-gray-200 hover:border-rose-300"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-900">{a.name}</span>
                      <span className="text-sm font-semibold text-rose-600">
                        +₹{a.price.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Special requests */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Special Requests (Optional)
              </label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Theme, timing, no-alcohol, dietary notes, etc..."
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-rose-600 focus:outline-none resize-none"
              />
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-6 rounded-xl border-2 border-rose-200">
              <div className="space-y-2 text-gray-700">
                <div className="flex justify-between">
                  <span>Venue base:</span>
                  <span className="font-semibold">₹{venueCost.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span>Package:</span>
                  <span className="font-semibold">
                    ₹{(selectedPackage?.pricePerGuest ?? 0).toLocaleString("en-IN")}/guest × {guests} = ₹
                    {packageCost.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Addons:</span>
                  <span className="font-semibold">₹{addonsCost.toLocaleString("en-IN")}</span>
                </div>
                <div className="border-t-2 border-rose-200 pt-2 flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total:</span>
                  <span className="text-3xl font-bold text-rose-600">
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
                  : "bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl"
              }`}
            >
              {loading ? "Processing..." : "Confirm Wedding Booking"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
