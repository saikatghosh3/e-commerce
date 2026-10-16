'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search, Home, Package, ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 px-4 py-16">
      <div className="w-full max-w-lg text-center">
        {/* Big 404 */}
        <div className="relative inline-block mb-8">
          <span className="block text-[7rem] sm:text-[9rem] font-black leading-none bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 bg-clip-text text-transparent select-none">
            404
          </span>
          <Compass
            size={44}
            className="absolute -right-4 -top-2 sm:-right-8 sm:top-0 text-orange-300 animate-pulse"
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          যে পাতাটি খুঁজছিলেন তা পাওয়া যায়নি
        </h1>
        <p className="text-gray-500 text-sm sm:text-base mb-8 leading-relaxed max-w-md mx-auto">
          লিংকটি সম্ভবত ভুল অথবা পাতাটি সরিয়ে ফেলা হয়েছে।
          নিচে থেকে খুঁজুন অথবা হোমে ফিরে যান।
        </p>

        {/* Search */}
        <form onSubmit={handleSearch} className="relative max-w-md mx-auto mb-8">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="পণ্য খুঁজুন..."
            className="w-full rounded-full border border-gray-300 bg-white py-3 pl-12 pr-32 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-orange-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/25"
          >
            খুঁজুন
          </button>
        </form>

        {/* Quick links */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/25"
          >
            <Home size={17} />
            হোমে যান
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 hover:text-orange-600 focus:outline-none focus:ring-4 focus:ring-gray-200"
          >
            <Package size={17} />
            সব পণ্য দেখুন
          </Link>
          <button
            onClick={() => router.back()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-transparent px-6 py-3 text-sm font-medium text-gray-500 transition hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            আগের পাতা
          </button>
        </div>

        <p className="mt-10 text-xs text-gray-400">
          সমস্যাটি হলে আমাদের সাথে{' '}
          <Link href="/contact" className="font-medium text-orange-600 hover:text-orange-700">
            যোগাযোগ করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
