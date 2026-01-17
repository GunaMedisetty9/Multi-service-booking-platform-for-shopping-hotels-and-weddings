"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-2xl font-bold text-teal-600">
          🛍️ MallBook
        </Link>

        {/* Navigation Links */}
        <div className="flex gap-6">
          <Link
            href="/shopping"
            className={`font-medium transition-colors ${
              isActive("/shopping")
                ? "text-teal-600"
                : "text-gray-700 hover:text-teal-600"
            }`}
          >
            Shopping
          </Link>
          <Link
            href="/hotels"
            className={`font-medium transition-colors ${
              isActive("/hotels")
                ? "text-teal-600"
                : "text-gray-700 hover:text-teal-600"
            }`}
          >
            Hotels
          </Link>
          <Link
            href="/weddings"
            className={`font-medium transition-colors ${
              isActive("/weddings")
                ? "text-teal-600"
                : "text-gray-700 hover:text-teal-600"
            }`}
          >
            Weddings
          </Link>
          <Link
            href="/contact"
            className={`font-medium transition-colors ${
              isActive("/contact")
                ? "text-teal-600"
                : "text-gray-700 hover:text-teal-600"
            }`}
          >
            Contact
          </Link>
          <Link
            href="/bookings"
            className={`font-medium transition-colors ${
              isActive("/bookings")
                ? "text-teal-600"
                : "text-gray-700 hover:text-teal-600"
            }`}
          >
            My Bookings
          </Link>
          <Link
            href="/admin"
            className={`font-medium px-4 py-2 rounded-lg transition-colors ${
              isActive("/admin")
                ? "bg-teal-600 text-white"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
}
