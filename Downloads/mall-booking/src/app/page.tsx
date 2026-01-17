import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to MallBook
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Your one-stop platform for shopping, hotels, and weddings
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/shopping"
            className="bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-teal-700"
          >
            Start Shopping
          </Link>
          <Link
            href="/bookings"
            className="border-2 border-teal-600 text-teal-600 px-8 py-3 rounded-lg font-semibold hover:bg-teal-50"
          >
            My Bookings
          </Link>
        </div>
      </section>

      {/* Services Grid */}
      <section className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <div className="text-5xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold mb-2">Shopping</h2>
          <p className="text-gray-600 mb-4">
            Book premium shopping experiences
          </p>
          <Link
            href="/shopping"
            className="text-teal-600 font-semibold hover:underline"
          >
            Explore →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <div className="text-5xl mb-4">🏨</div>
          <h2 className="text-2xl font-bold mb-2">Hotels</h2>
          <p className="text-gray-600 mb-4">
            Reserve your perfect stay
          </p>
          <Link
            href="/hotels"
            className="text-teal-600 font-semibold hover:underline"
          >
            Explore →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <div className="text-5xl mb-4">💍</div>
          <h2 className="text-2xl font-bold mb-2">Weddings</h2>
          <p className="text-gray-600 mb-4">
            Plan your special day
          </p>
          <Link
            href="/weddings"
            className="text-teal-600 font-semibold hover:underline"
          >
            Explore →
          </Link>
        </div>
      </section>
    </div>
  );
}
