'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Shapes } from 'lucide-react';

const BLUR_DATA_URL =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMCIgaGVpZ2h0PSIxMCI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZjFmMmY1Ii8+PC9zdmc+';

const AUTO_SCROLL_MS = 3000;
// Arrow click / hover korle auto-scroll thambe, porashxa abar start hobe
const PAUSE_AFTER_INTERACT_MS = 8000;

export default function FeaturedCategoriesSection({ categories = [] }) {
  const scrollerRef = useRef(null);
  const wrapRef = useRef(null);
  const pausedUntilRef = useRef(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [arrowTop, setArrowTop] = useState(null);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft < maxScroll - 4);
  }, []);

  // Arrow gula circle-er exact center-e bosabo
  const updateArrowTop = useCallback(() => {
    const wrap = wrapRef.current;
    const el = scrollerRef.current;
    if (!wrap || !el) return;
    const circle = el.querySelector('li a > div');
    if (!circle) return;
    const wrapRect = wrap.getBoundingClientRect();
    const circleRect = circle.getBoundingClientRect();
    setArrowTop(circleRect.top - wrapRect.top + circleRect.height / 2);
  }, []);

  useLayoutEffect(() => {
    updateScrollState();
    updateArrowTop();
    const el = scrollerRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const observer = new ResizeObserver(() => {
      updateScrollState();
      updateArrowTop();
    });
    observer.observe(el);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [updateScrollState, updateArrowTop, categories.length]);

  const getItemStep = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return 240;
    const item = el.querySelector('li');
    if (!item) return 240;
    const styles = window.getComputedStyle(el);
    const gap = parseFloat(styles.columnGap || styles.gap || '0') || 0;
    return item.getBoundingClientRect().width + gap;
  }, []);

  const scrollByAmount = useCallback(
    (direction) => {
      const el = scrollerRef.current;
      if (!el) return;
      // User nicchoy ektu auto-move thambe
      pausedUntilRef.current = Date.now() + PAUSE_AFTER_INTERACT_MS;
      if (direction === 0) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: direction * getItemStep(), behavior: 'smooth' });
      }
    },
    [getItemStep]
  );

  // Auto slider: shob dega shesh hole abar shuru theke
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || categories.length < 2) return;

    const timer = window.setInterval(() => {
      if (hovering) return;
      if (Date.now() < pausedUntilRef.current) return;

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) return;

      if (el.scrollLeft >= maxScroll - 6) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: getItemStep(), behavior: 'smooth' });
      }
    }, AUTO_SCROLL_MS);

    return () => window.clearInterval(timer);
  }, [hovering, categories.length, getItemStep]);

  if (!categories.length) return null;

  const handlePause = () => {
    setHovering(true);
    pausedUntilRef.current = Date.now() + PAUSE_AFTER_INTERACT_MS;
  };
  const handleResume = () => {
    setHovering(false);
    pausedUntilRef.current = Date.now() + 2000;
  };

  return (
    <section className="relative bg-white py-12 sm:py-16 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered header */}
        <div className="mb-8 sm:mb-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700 bg-orange-50 border border-orange-100 rounded-full px-3.5 py-1.5 mb-3">
            <Shapes size={15} />
            ক্যাটাগরি থেকে কিনুন
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            বিশেষ বিভাগ
          </h2>
          <div className="w-12 h-1 bg-orange-600 mt-3.5 rounded-full" />
        </div>

        <div
          ref={wrapRef}
          className="relative group/slider"
          onMouseEnter={handlePause}
          onMouseLeave={handleResume}
          onFocusCapture={handlePause}
          onBlurCapture={handleResume}
          onTouchStart={handlePause}
        >
          <ul
            ref={scrollerRef}
            onScroll={updateScrollState}
            className="flex gap-4 sm:gap-5 lg:gap-6 overflow-x-auto pt-6 pb-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory scroll-smooth"
          >
            {categories.map((category, index) => (
              <li
                key={category._id}
                className="snap-start shrink-0 w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.84rem)] md:w-[calc(25%-0.94rem)] lg:w-[calc(20%-1.2rem)] xl:w-[calc(16.667%-1.25rem)]"
              >
                <Link
                  href={category.href}
                  className="group flex flex-col items-center text-center"
                >
                  <div className="w-full aspect-square rounded-full bg-white p-2 ring-1 ring-slate-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-300 group-hover:ring-orange-300 group-hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.5)] group-hover:-translate-y-1">
                    <div className="relative h-full w-full overflow-hidden rounded-full bg-slate-100">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 45vw, (max-width: 768px) 30vw, (max-width: 1024px) 23vw, (max-width: 1280px) 18vw, 16vw"
                        className="object-cover object-center transition-transform duration-500 group-hover:scale-110"
                        placeholder="blur"
                        blurDataURL={BLUR_DATA_URL}
                        priority={index < 4}
                      />
                    </div>
                  </div>
                  <span className="mt-3.5 min-h-[2.75rem] text-sm font-semibold text-slate-700 leading-snug line-clamp-2 px-1 transition-colors group-hover:text-orange-600">
                    {category.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Dui pashe arrow — circle-er center-e, slider-er upor overlay */}
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            disabled={!canScrollPrev}
            aria-label="আগের ক্যাটাগরি"
            style={arrowTop != null ? { top: arrowTop } : undefined}
            className="absolute left-0 sm:-left-2 lg:-left-4 top-[30%] -translate-y-1/2 z-10 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-md backdrop-blur-sm transition hover:border-orange-300 hover:text-orange-600 hover:shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            disabled={!canScrollNext}
            aria-label="পরের ক্যাটাগরি"
            style={arrowTop != null ? { top: arrowTop } : undefined}
            className="absolute right-0 sm:-right-2 lg:-right-4 top-[30%] -translate-y-1/2 z-10 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-md backdrop-blur-sm transition hover:border-orange-300 hover:text-orange-600 hover:shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
