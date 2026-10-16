'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Home, LayoutGrid, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { CART_UPDATED_EVENT, getCartCount, readCart } from '@/lib/cart';
import { useSiteData } from '@/lib/SiteDataContext';

const buildCategoryHref = (category, subCategory) => {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (subCategory) params.set('subCategory', subCategory);
  return `/products?${params.toString()}`;
};

export default function MobileBottomNav() {
  const { categories = [] } = useSiteData();
  const pathname = usePathname();
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [panel, setPanel] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const updateCartCount = () => setCartCount(getCartCount(readCart()));
    const updateVisibility = () => setIsVisible(window.scrollY > 120);

    updateCartCount();
    updateVisibility();
    window.addEventListener(CART_UPDATED_EVENT, updateCartCount);
    window.addEventListener('storage', updateCartCount);
    window.addEventListener('scroll', updateVisibility, { passive: true });

    return () => {
      window.removeEventListener(CART_UPDATED_EVENT, updateCartCount);
      window.removeEventListener('storage', updateCartCount);
      window.removeEventListener('scroll', updateVisibility);
    };
  }, []);

  useEffect(() => {
    setPanel(null);
  }, [pathname]);

  useEffect(() => {
    if (!panel) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setPanel(null);
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [panel]);

  useEffect(() => {
    if (panel === 'search') searchInputRef.current?.focus();
  }, [panel]);

  const topCategories = categories.filter((category) => !category.parent);
  const getSubcategories = (categoryId) =>
    categories.filter((category) => String(category.parent) === String(categoryId));
  const isAccountActive = ['/profile', '/auth/login', '/auth/register'].some((path) =>
    pathname.startsWith(path),
  );

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      searchInputRef.current?.focus();
      return;
    }

    setPanel(null);
    router.push(`/products?search=${encodeURIComponent(query)}`);
  };

  const togglePanel = (nextPanel) => {
    setPanel((currentPanel) => (currentPanel === nextPanel ? null : nextPanel));
  };

  const navItemClass = (isActive) =>
    `relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-semibold tracking-wide transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white ${
      isActive
        ? 'text-white before:absolute before:left-1/2 before:top-0 before:h-[3px] before:w-8 before:-translate-x-1/2 before:rounded-b-full before:bg-white'
        : 'text-white/80 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <>
      {panel && (
        <>
          <button
            type="button"
            aria-label="বন্ধ করুন"
            className="fixed inset-0 z-[60] bg-slate-950/40 backdrop-blur-[1px] md:hidden"
            onClick={() => setPanel(null)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-label={panel === 'search' ? 'পণ্য খুঁজুন' : 'ক্যাটাগরি মেনু'}
            className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[65] max-h-[65dvh] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 pb-5 shadow-2xl md:hidden"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {panel === 'search' ? 'পণ্য খুঁজুন' : 'ক্যাটাগরি'}
              </h2>
              <button
                type="button"
                onClick={() => setPanel(null)}
                aria-label="বন্ধ করুন"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <X size={18} />
              </button>
            </div>

            {panel === 'search' ? (
              <form onSubmit={submitSearch} className="flex gap-2">
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="পণ্যের নাম লিখুন..."
                  aria-label="পণ্য খুঁজুন"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-orange-500 px-4 font-semibold text-white transition hover:bg-orange-600"
                >
                  খুঁজুন
                </button>
              </form>
            ) : (
              <nav aria-label="পণ্য ক্যাটাগরি" className="space-y-2">
                <Link
                  href="/products"
                  onClick={() => setPanel(null)}
                  className="block rounded-xl bg-orange-50 px-4 py-3 text-sm font-semibold text-orange-700"
                >
                  সব পণ্য দেখুন
                </Link>
                {topCategories.map((category) => {
                  const subcategories = getSubcategories(category._id);

                  return (
                    <div key={category._id} className="rounded-xl border border-slate-100 p-3">
                      <Link
                        href={buildCategoryHref(category.name)}
                        onClick={() => setPanel(null)}
                        className="block text-sm font-semibold text-slate-800"
                      >
                        {category.name}
                      </Link>
                      {subcategories.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {subcategories.map((subcategory) => (
                            <Link
                              key={subcategory._id}
                              href={buildCategoryHref(category.name, subcategory.name)}
                              onClick={() => setPanel(null)}
                              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-600 transition hover:bg-orange-50 hover:text-orange-700"
                            >
                              {subcategory.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            )}
          </section>
        </>
      )}

      <nav
        aria-label="Mobile navigation"
        className={`fixed inset-x-0 bottom-0 z-[70] flex pb-[env(safe-area-inset-bottom)] bg-[#f58220] shadow-[0_-4px_18px_rgba(15,23,42,0.14)] transition-transform duration-300 md:hidden ${
          isVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
        aria-hidden={!isVisible}
      >
        <Link
          href="/"
          aria-label="হোম"
          aria-current={pathname === '/' ? 'page' : undefined}
          tabIndex={isVisible ? 0 : -1}
          className={navItemClass(pathname === '/')}
        >
          <Home size={21} strokeWidth={2} />
          <span>HOME</span>
        </Link>
        <button
          type="button"
          aria-label="ক্যাটাগরি মেনু"
          aria-expanded={panel === 'menu'}
          tabIndex={isVisible ? 0 : -1}
          onClick={() => togglePanel('menu')}
          className={navItemClass(panel === 'menu')}
        >
          <LayoutGrid size={21} strokeWidth={2} />
          <span>MENU</span>
        </button>
        <Link
          href="/cart"
          aria-label={`কার্ট, ${cartCount} টি পণ্য`}
          aria-current={pathname.startsWith('/cart') ? 'page' : undefined}
          tabIndex={isVisible ? 0 : -1}
          className={navItemClass(pathname.startsWith('/cart'))}
        >
          <span className="relative">
            <ShoppingBag size={21} strokeWidth={2} />
            <span className="absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-bold leading-none text-white">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          </span>
          <span>CART</span>
        </Link>
        <button
          type="button"
          aria-label="পণ্য খুঁজুন"
          aria-expanded={panel === 'search'}
          tabIndex={isVisible ? 0 : -1}
          onClick={() => togglePanel('search')}
          className={navItemClass(panel === 'search')}
        >
          <Search size={21} strokeWidth={2} />
          <span>SEARCH</span>
        </button>
        <Link
          href="/profile"
          aria-label="আমার অ্যাকাউন্ট"
          aria-current={isAccountActive ? 'page' : undefined}
          tabIndex={isVisible ? 0 : -1}
          className={navItemClass(isAccountActive)}
        >
          <UserRound size={21} strokeWidth={2} />
          <span>ACCOUNT</span>
        </Link>
      </nav>
    </>
  );
}
