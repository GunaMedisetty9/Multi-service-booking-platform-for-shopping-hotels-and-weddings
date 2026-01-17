"use client";

import { useState } from "react";
import { supabase } from "../lib/supabase";

// Preset services with rates
const SHOPPING_SERVICES = [
  { id: 1, name: "VIP Shopping Assistant", ratePerHour: 1000 },
  { id: 2, name: "Premium Mall Tour", ratePerHour: 800 },
  { id: 3, name: "Personal Stylist", ratePerHour: 1500 },
  { id: 4, name: "Group Shopping Package", ratePerHour: 600 },
];

export default function ShoppingBookingForm() {
  const [selectedService, setSelectedService] = useState<typeof SHOPPING_SERVICES[0] | null>(null);
  const [bookingDate, setBookingDate] = useState<string>("");
  const [hours, setHours] = useState<number>(1);
  const [guests, setGuests] = useState<number>(1);
  const [specialRequests, setSpecialRequests] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);

  // Calculate total amount
  const calculateTotal = () => {
    if (!selectedService) return 0;
    return selectedService.ratePerHour * hours;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Validate inputs
      if (!selectedService) {
        setError("Please select a service");
        setLoading(false);
        return;
      }
      if (!bookingDate) {
        setError("Please select a booking date");
        setLoading(false);
        return;
      }

      // For MVP: use a dummy user_id (later will be actual logged-in user)
      const userId = "3037f4ee-d573-4d42-b049-11dfff0999f2"; // admin user ID from sample data

      const totalAmount = calculateTotal();

      // Insert into Supabase
      const { data, error: insertError } = await supabase
        .from("bookings")
        .insert({
          user_id: userId,
          service_type: "shopping",
          service_name: selectedService.name,
          booking_date: bookingDate,
          quantity: hours,
          amount: totalAmount,
          status: "pending",
          special_requests: specialRequests || null,
        });

      if (insertError) {
        setError(`Booking failed: ${insertError.message}`);
        setLoading(false);
        return;
      }

      // Success
      setSuccess(true);
      // Reset form
      setSelectedService(null);
      setBookingDate("");
      setHours(1);
      setGuests(1);
      setSpecialRequests("");

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = calculateTotal();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🛒</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Book Your Shopping Experience
          </h1>
          <p className="text-lg text-gray-600">
            Premium shopping assistance tailored to your needs
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-100 border-l-4 border-green-500 text-green-700 rounded-lg">
            ✅ Booking confirmed! Check your email for details.
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-lg">
            ❌ {error}
          </div>
        )}

        {/* Main Form Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Service Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Select Service
              </label>
              <div className="grid grid-cols-2 gap-3">
                {SHOPPING_SERVICES.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedService(service)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedService?.id === service.id
                        ? "border-teal-600 bg-teal-50"
                        : "border-gray-200 hover:border-teal-300"
                    }`}
                  >
                    <div className="font-semibold text-gray-900 text-left">
                      {service.name}
                    </div>
                    <div className="text-sm text-teal-600 font-medium text-left">
                      ₹{service.ratePerHour}/hr
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Booking Date */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Booking Date
              </label>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-600 focus:outline-none transition-colors"
              />
            </div>

            {/* 3. Duration (Hours) with Slider */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="block text-sm font-semibold text-gray-900">
                  Duration
                </label>
                <span className="text-2xl font-bold text-teal-600">{hours} hrs</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>1 hour</span>
                <span>8 hours</span>
              </div>
            </div>

            {/* 4. Number of Guests */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Number of Guests
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setGuests(Math.max(1, guests - 1))}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-lg transition-colors"
                >
                  −
                </button>
                <span className="text-3xl font-bold text-teal-600 w-12 text-center">
                  {guests}
                </span>
                <button
                  type="button"
                  onClick={() => setGuests(guests + 1)}
                  className="w-12 h-12 rounded-lg bg-gray-200 hover:bg-gray-300 font-bold text-lg transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* 5. Special Requests */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Special Requests (Optional)
              </label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="E.g., Specific stores, budget preference, style interests..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-teal-600 focus:outline-none transition-colors resize-none"
                rows={4}
              />
            </div>

            {/* Price Summary */}
            <div className="bg-gradient-to-r from-teal-50 to-blue-50 p-6 rounded-xl border-2 border-teal-200">
              <div className="space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Rate per hour:</span>
                  <span className="font-semibold">
                    ₹{selectedService?.ratePerHour || 0}/hr
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Duration:</span>
                  <span className="font-semibold">{hours} hours</span>
                </div>
                <div className="border-t-2 border-teal-200 pt-2 flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total Amount:</span>
                  <span className="text-3xl font-bold text-teal-600">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !selectedService || !bookingDate}
              className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                loading || !selectedService || !bookingDate
                  ? "bg-gray-400 cursor-not-allowed text-gray-600"
                  : "bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white shadow-lg hover:shadow-xl"
              }`}
            >
              {loading ? "Processing..." : "Confirm Booking"}
            </button>
          </form>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 <span className="font-semibold">Note:</span> This is your premium booking form. Confirmation email will be sent to your registered email address.
          </p>
        </div>
      </div>
    </div>
  );
}
