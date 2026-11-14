'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { useSiteData } from '@/lib/SiteDataContext';

const buildHref = (category, subCategory) => {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (subCategory) params.set('subCategory', subCategory);
  const qs = params.toString();
  return qs ? `/products?${qs}` : '/products';
};

const getmaxVisible = () => {
  if (typeof window === 'undefined') return 8;
  const w = window.innerWidth;
  if (w >= 1440) return 9;
  if (w >= 1280) return 8;
  if (w >= 1024) return 6;
  return 5;
};

export default function CategoryBar() {
  const { categories } = useSiteData();
  const pathname = usePathname();
  const [openMore, setOpenMore] = useState(false);
  const [active, setActive] = useState({ category: '', subCategory: '' });
  const [maxVisible, setMaxVisible] = useState(8);
  const moreRef = useRef(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      setActive({
        category: params.get('category') || '',
        subCategory: params.get('subCategory') || '',
      });
    } catch { }
    setOpenMore(false);
  }, [pathname]);

  useEffect(() => {
    const compute = () => setMaxVisible(getmaxVisible());
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  useEffect(() => {
    if (!openMore) return;
    const onClickOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) setOpenMore(false);
    };
    const onEscape = (e) => {
      if (e.key === 'Escape') setOpenMore(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [openMore]);

  const topCategories = (categories || []).filter((c) => !c.parent);
  if (topCategories.length === 0) return null;

  const subsOf = (catId) => (categories || []).filter((c) => String(c.parent) === String(catId));

  const visible = topCategories.slice(0, maxVisible);
  const overflow = topCategories.slice(maxVisible);

  const desktopItemClass = (isActive) =>
    `flex items-center gap-1 rounded-lg px-4 my-[7px] text-[13px] whitespace-nowrap transition-all duration-200 group-hover/cat:bg-white/20 ${
      isActive
        ? 'bg-white text-orange-700 font-semibold shadow-sm shadow-orange-900/10'
        : 'font-medium text-white/90 hover:bg-white/25 hover:text-white'
    }`;

  return (
    <div className="bg-gradient-to-r from-orange-600 via-orange-600 to-orange-700 text-white border-b border-orange-800/30 shadow-sm">
      <div className="hidden md:flex items-stretch h-11 px-2 justify-center">
        <div className="flex items-stretch min-w-0 overflow-hidden gap-1.5">
          <Link
            href="/products"
            className={desktopItemClass(!active.category)}
          >
            সব পণ্য
          </Link>

          {visible.map((cat) => {
            const subs = subsOf(cat._id);
            const isActive = active.category === cat.name;
            return (
              <div key={cat._id} className="relative flex items-stretch group/cat">
                <Link
                  href={buildHref(cat.name)}
                  className={desktopItemClass(isActive)}
                >
                  {cat.name}
                  {subs.length > 0 && (
                    <ChevronDown size={13} className="opacity-70 group-hover/cat:rotate-180 transition-transform duration-200" />
                  )}
                </Link>
                {subs.length > 0 && (
                  <div className="invisible opacity-0 group-hover/cat:visible group-hover/cat:opacity-100 absolute left-0 top-full z-50 transition-all duration-150">
                    <div className="w-60 bg-white text-slate-700 rounded-b-2xl shadow-2xl border border-slate-200 p-2">
                      <Link
                        href={buildHref(cat.name)}
                        className="flex items-center justify-between px-3 py-2.5 text-[13px] font-semibold text-orange-700 hover:bg-orange-50 rounded-xl"
                      >
                        সব {cat.name}
                        <span className="text-[11px] font-normal text-gray-400">{subs.length} টি</span>
                      </Link>
                      <div className="h-px bg-slate-100 my-1" />
                      {subs.map((sub) => (
                        <Link
                          key={sub._id}
                          href={buildHref(cat.name, sub.name)}
                          className={`block px-3 py-2 text-[13px] rounded-xl transition-colors ${
                            active.subCategory === sub.name && isActive
                              ? 'bg-orange-50 text-orange-700 font-semibold'
                              : 'text-slate-600 hover:bg-orange-50 hover:text-orange-700'
                          }`}
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {overflow.length > 0 && (
          <div ref={moreRef} className="relative flex items-stretch flex-shrink-0">
            <button
              type="button"
              onClick={() => setOpenMore((v) => !v)}
              className="flex items-center gap-1.5 px-4 text-[13px] font-semibold hover:bg-white/15 transition-colors"
              aria-expanded={openMore}
              aria-haspopup="menu"
            >
              আরও
              <span className="min-w-5 h-5 px-1 rounded-full bg-white/25 text-[11px] font-bold flex items-center justify-center">
                {overflow.length}
              </span>
              <ChevronDown size={14} className={`transition-transform duration-200 ${openMore ? 'rotate-180' : ''}`} />
            </button>
            {openMore && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 w-72 bg-white text-slate-700 rounded-b-2xl shadow-2xl border border-slate-200 p-2 max-h-96 overflow-y-auto"
              >
                {overflow.map((cat) => {
                  const subs = subsOf(cat._id);
                  return (
                    <div key={cat._id}>
                      <Link
                        href={buildHref(cat.name)}
                        onClick={() => setOpenMore(false)}
                        role="menuitem"
                        className={`flex items-center justify-between px-3 py-2.5 text-[13px] font-semibold rounded-xl transition-colors ${
                          active.category === cat.name
                            ? 'bg-orange-50 text-orange-700'
                            : 'text-slate-800 hover:bg-orange-50 hover:text-orange-700'
                        }`}
                      >
                        {cat.name}
                        {subs.length > 0 && (
                          <span className="text-[11px] font-normal text-gray-400">{subs.length} টি</span>
                        )}
                      </Link>
                      {subs.map((sub) => (
                        <Link
                          key={sub._id}
                          href={buildHref(cat.name, sub.name)}
                          onClick={() => setOpenMore(false)}
                          role="menuitem"
                          className={`block pl-8 pr-3 py-1.5 text-xs rounded-lg transition-colors ${
                            active.subCategory === sub.name && active.category === cat.name
                              ? 'bg-orange-50 text-orange-700 font-semibold'
                              : 'text-slate-500 hover:bg-orange-50 hover:text-orange-700'
                          }`}
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="md:hidden">
        <div className="flex gap-2 overflow-x-auto px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href="/products"
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs transition-all duration-200 ${
              !active.category
                ? 'bg-white font-semibold text-orange-700 shadow-sm'
                : 'bg-white/15 font-medium text-white/90 hover:bg-white/25 hover:text-white'
            }`}
          >
            সব পণ্য
          </Link>
          {topCategories.map((cat) => (
            <Link
              key={cat._id}
              href={buildHref(cat.name)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs transition-all duration-200 ${
                active.category === cat.name
                  ? 'bg-white font-semibold text-orange-700 shadow-sm'
                  : 'bg-white/15 font-medium text-white/90 hover:bg-white/25 hover:text-white'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
