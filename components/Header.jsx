'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Menu, PackageSearch, Search, ShoppingCart, ShoppingBag, X, User, LogOut, ChevronRight } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '@/lib/redux/slices/authSlice';
import { CART_UPDATED_EVENT, getCartCount, readCart } from '@/lib/cart';
import { getWishlistCount, readWishlist, WISHLIST_UPDATED_EVENT } from '@/lib/wishlist';
import { useSiteData } from '@/lib/SiteDataContext';
import CategoryBar from '@/components/CategoryBar';

export default function Header() {
  const { settings: contextSettings, categories = [] } = useSiteData();
  const [settings, setSettings] = useState(contextSettings);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user: authUser, isAuthenticated } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();

  const [storedUser, setStoredUser] = useState(null);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem('user');
      const t = localStorage.getItem('token');
      setStoredUser(u ? JSON.parse(u) : null);
      setHasToken(!!t);
    } catch {
      setStoredUser(null);
      setHasToken(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (contextSettings) setSettings(contextSettings);
  }, [contextSettings]);

  useEffect(() => {
    setIsOpen(false);
    setShowUserMenu(false);
  }, [pathname]);

  // Drawer lock: scroll rok + Escape diye bondho
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const isLoggedIn = isAuthenticated || hasToken;
  const activeUser = authUser || storedUser;

  useEffect(() => {
    const updateCartCount = () => setCartCount(getCartCount(readCart()));
    const updateWishlistCount = () => setWishlistCount(getWishlistCount(readWishlist()));

    updateCartCount();
    updateWishlistCount();
    window.addEventListener(CART_UPDATED_EVENT, updateCartCount);
    window.addEventListener(WISHLIST_UPDATED_EVENT, updateWishlistCount);
    window.addEventListener('storage', updateCartCount);
    window.addEventListener('storage', updateWishlistCount);

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, updateCartCount);
      window.removeEventListener(WISHLIST_UPDATED_EVENT, updateWishlistCount);
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('storage', updateWishlistCount);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setIsOpen(false);
    }
  };

  const s = settings || {};

  const navLinkClass = (isActive) =>
    `relative text-sm font-medium transition-colors duration-200 after:absolute after:-bottom-1.5 after:left-1/2 after:h-0.5 after:w-0 after:-translate-x-1/2 after:rounded-full after:bg-orange-600 after:transition-all after:duration-300 hover:after:w-6 ${
      isActive
        ? 'text-orange-600 after:w-6'
        : 'text-gray-700 hover:text-orange-600'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/98 backdrop-blur-md shadow-sm border-b border-slate-200'
          : 'bg-white/98 backdrop-blur-md border-b border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex justify-between items-center h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group relative z-10">
            <div className="w-9 h-9 rounded-full overflow-hidden shadow-sm group-hover:shadow-md transition-all duration-300 flex-shrink-0 bg-slate-900 ring-1 ring-slate-200">
              <img 
                src={(s.logo && s.logo.trim()) ? s.logo : '/images/logoEliteStore.jpg'} 
                alt="Logo" 
                className="w-full h-full object-cover object-center" 
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.innerHTML = '<div class="w-9 h-9 bg-slate-900 rounded-full flex items-center justify-center"><span class="text-white font-bold text-base">' + (s.logoLetter || 'E') + '</span></div>';
                }}
              />
            </div>
            <span className="hidden md:inline text-xl font-bold text-slate-900">
              {s.siteName || s.siteNameEnglish || ""}
            </span>
          </Link>

          {/* Mobile: site name centered */}
          <span className="md:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-lg font-bold text-slate-900 whitespace-nowrap pointer-events-none">
            {s.siteName || s.siteNameEnglish || ""}
          </span>

          {/* Desktop: nav links — dead center of navbar (xl+ only, guaranteed space) */}
          <nav className="hidden xl:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center gap-8 z-10 whitespace-nowrap">
            <Link
              href="/products"
              className={navLinkClass(pathname.startsWith('/products'))}
            >
              কেনাকাটা
            </Link>

            <Link
              href="/track-order"
              className={`flex items-center gap-1.5 ${navLinkClass(pathname.startsWith('/track-order'))}`}
            >
              <PackageSearch size={18} />
              ট্র্যাক অর্ডার
            </Link>
          </nav>

          {/* Desktop: search + actions (right side) */}
          <div className="hidden md:flex flex-1 xl:flex-none items-center gap-5 xl:gap-6">
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex flex-1 xl:flex-none mx-4 xl:mx-0 xl:w-72">
              <div className="relative w-full max-w-md mx-auto">
                <input
                  type="text"
                  placeholder="পণ্য খুঁজুন..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all duration-200"
                />
                <button type="submit" className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-orange-600 transition-colors">
                  <Search size={20} />
                </button>
              </div>
            </form>

            {/* Nav links — right side until xl (centered nav takes over at xl+) */}
            <div className="flex items-center gap-5 xl:hidden">
              <Link
                href="/products"
                className={navLinkClass(pathname.startsWith('/products'))}
              >
                কেনাকাটা
              </Link>

              <Link
                href="/track-order"
                className={`flex items-center gap-1.5 ${navLinkClass(pathname.startsWith('/track-order'))}`}
              >
                <PackageSearch size={18} />
                ট্র্যাক অর্ডার
              </Link>
            </div>

            {/* Action icons */}
            <div className="flex items-center gap-4 xl:gap-5">
              <Link href="/wishlist" className="relative text-gray-700 hover:text-orange-600 transition-colors">
              <Heart size={22} />
              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link href="/cart" className="relative flex items-center space-x-2 bg-orange-600 text-white px-5 py-2.5 rounded-full hover:bg-orange-700 transition-all shadow-md">
              <ShoppingCart size={20} />
              <span className="font-medium">কার্ট</span>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="p-2 text-gray-700 hover:text-orange-600 transition-colors rounded-full hover:bg-gray-100"
                >
                  <User size={22} />
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full pt-3 z-50" onMouseLeave={() => setShowUserMenu(false)}>
                    <div className="w-48 bg-white border border-slate-200 rounded-lg shadow-lg p-1.5">
                      <Link
                        href="/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                      >
                        <User size={16} />
                        My Profile
                      </Link>
                      <Link
                        href="/profile"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors"
                      >
                        <ShoppingCart size={16} />
                        My Orders
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={() => {
                          localStorage.removeItem('token');
                          localStorage.removeItem('user');
                          localStorage.removeItem('adminToken');
                          localStorage.removeItem('adminUser');
                          dispatch(logout());
                          setShowUserMenu(false);
                          router.push('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors"
              >
                Sign In
              </Link>
            )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label="মেনু"
            aria-expanded={isOpen}
            className={`md:hidden p-2 rounded-full transition-colors ${
              isOpen ? 'bg-orange-50 text-orange-600' : 'text-gray-700 hover:bg-gray-100 hover:text-orange-600'
            }`}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <CategoryBar />

      {/* Mobile Drawer */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div className="md:hidden fixed inset-0 z-[80]">
          {/* Backdrop */}
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsOpen(false)}
            aria-label="মেনু বন্ধ করুন"
          />

          {/* Panel */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="মেনু"
            className="absolute right-0 top-0 flex h-screen h-[100dvh] w-[min(88vw,24rem)] flex-col bg-white shadow-2xl animate-drawer-in"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-4 h-14 border-b border-slate-100 shrink-0 bg-white">
              <span className="font-bold text-slate-900">মেনু</span>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
              >
                <X size={22} />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {/* User or login */}
              <div className="px-4 pt-4 pb-3">
                {isLoggedIn ? (
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <div className="flex items-center gap-3 pb-3 mb-2 border-b border-gray-200">
                      <div className="w-11 h-11 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        {(activeUser?.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{activeUser?.name || 'ব্যবহারকারী'}</p>
                        {activeUser?.email && <p className="text-xs text-gray-500 truncate">{activeUser.email}</p>}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 px-2 py-2.5 text-sm text-gray-700 hover:text-orange-600 rounded-lg transition-colors">
                        <User size={17} /> আমার প্রোফাইল
                      </Link>
                      <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 px-2 py-2.5 text-sm text-gray-700 hover:text-orange-600 rounded-lg transition-colors">
                        <ShoppingBag size={17} /> আমার অর্ডার
                      </Link>
                      <button
                        onClick={() => {
                          localStorage.removeItem('token');
                          localStorage.removeItem('user');
                          localStorage.removeItem('adminToken');
                          localStorage.removeItem('adminUser');
                          dispatch(logout());
                          setIsOpen(false);
                          router.push('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-2 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut size={17} /> সাইন আউট
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <Link href="/auth/login" onClick={() => setIsOpen(false)} className="block py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-center transition-colors">
                      সাইন ইন
                    </Link>
                    <Link href="/auth/register" onClick={() => setIsOpen(false)} className="block py-3 border border-orange-200 text-orange-700 hover:bg-orange-50 rounded-xl font-medium text-center transition-colors">
                      নতুন অ্যাকাউন্ট খুলুন
                    </Link>
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="px-4 pb-3">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="পণ্য খুঁজুন..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 min-w-0 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  />
                  <button type="submit" aria-label="খুঁজুন" className="px-4 bg-orange-600 text-white rounded-full hover:bg-orange-700 transition-colors shrink-0">
                    <Search size={18} />
                  </button>
                </form>
              </div>

              {/* Quick links */}
              <nav className="px-2 pb-2">
                <p className="px-4 pb-2 text-[11px] font-bold uppercase tracking-widest text-gray-400">দ্রুত লিংক</p>

                <Link href="/products" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 text-[15px] text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded-xl font-medium transition-colors">
                  <ShoppingCart size={19} className="text-gray-400" /> কেনাকাটা
                </Link>

                <Link href="/track-order" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 text-[15px] text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded-xl font-medium transition-colors">
                  <PackageSearch size={19} className="text-gray-400" /> ট্র্যাক অর্ডার
                </Link>

                <Link href="/wishlist" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 text-[15px] text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded-xl font-medium transition-colors">
                  <Heart size={19} className="text-gray-400" /> উইশলিস্ট
                  {wishlistCount > 0 && <span className="ml-auto text-orange-600 font-bold text-sm">({wishlistCount})</span>}
                </Link>
              </nav>

              {/* Categories */}
              {categories.filter((c) => !c.parent).length > 0 && (
                <nav className="px-2 pb-4">
                  <p className="px-4 pb-2 text-[11px] font-bold uppercase tracking-widest text-gray-400">ক্যাটাগরি</p>
                  {categories.filter((c) => !c.parent).map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/products?category=${encodeURIComponent(cat.name)}`}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-[15px] text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded-xl font-medium transition-colors"
                    >
                      <span className="truncate">{cat.name}</span>
                      <ChevronRight size={16} className="text-gray-300 shrink-0" />
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            {/* Drawer footer — Cart CTA */}
            <div className="shrink-0 border-t border-slate-100 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Link
                href="/cart"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 py-3 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-colors"
              >
                <ShoppingCart size={19} />
                কার্ট{cartCount > 0 ? ` (${cartCount})` : ''}
              </Link>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </header>
  );
}
