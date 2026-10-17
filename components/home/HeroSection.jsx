'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSiteData } from '@/lib/SiteDataContext';

const DEFAULT_SLIDES = [
  { image: '/images/hero1.png', alt: 'প্রথম হিরো ব্যানার' },
  { image: '/images/heo2.png', alt: 'দ্বিতীয় হিরো ব্যানার' },
  { image: '/images/vegetables.jpg', alt: 'তৃতীয় হিরো ব্যানার' },
];

const DEFAULT_SIDE_IMAGE = '/images/Badam milk.jpg';

export default function HeroSlider() {
  const { settings } = useSiteData();

  const slides = useMemo(() => {
    const fromSettings = (settings?.heroSlides || [])
      .map((slide) => ({
        image: (slide?.image || '').trim(),
        alt: (slide?.alt || '').trim(),
      }))
      .filter((slide) => slide.image);
    return fromSettings.length > 0 ? fromSettings : DEFAULT_SLIDES;
  }, [settings]);

  const sideImage = (settings?.heroSideImage || '').trim() || DEFAULT_SIDE_IMAGE;

  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const nextSlide = useCallback(() => {
    setCurrentSlide((current) => (current + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((current) => (current - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    setCurrentSlide(0);
  }, [slides.length]);

  useEffect(() => {
    const interval = window.setInterval(nextSlide, 5000);
    return () => window.clearInterval(interval);
  }, [nextSlide]);

  const handleTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;

    const distance = touchStart - touchEnd;
    if (distance > 50) nextSlide();
    if (distance < -50) prevSlide();
    setTouchStart(null);
    setTouchEnd(null);
  };

  return (
    <section className="w-full bg-[#fbf9f5] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr]">
        <div
          aria-label="প্রচারমূলক ছবি"
          className="relative h-[180px] w-full min-w-0 overflow-hidden rounded-lg bg-white shadow-sm sm:h-auto sm:min-h-[320px] lg:min-h-[394px]"
          onTouchStart={(event) => {
            setTouchStart(event.targetTouches[0].clientX);
            setTouchEnd(null);
          }}
          onTouchMove={(event) => setTouchEnd(event.targetTouches[0].clientX)}
          onTouchEnd={handleTouchEnd}
        >
          {slides.map((slide, index) => (
            <div
              key={`${index}-${slide.image}`}
              className={`absolute inset-0 transition-opacity duration-700 ${
                index === currentSlide ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
              aria-hidden={index !== currentSlide}
            >
              <Image
                src={slide.image}
                alt={slide.alt || 'হিরো ব্যানার'}
                fill
                priority={index === 0}
                sizes="(max-width: 1024px) 100vw, 67vw"
                className="object-contain"
              />
            </div>
          ))}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="আগের ছবি"
                className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm bg-white/80 text-orange-600 shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 sm:left-4 sm:h-10 sm:w-10"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="পরের ছবি"
                className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-sm bg-white/80 text-orange-600 shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 sm:right-4 sm:h-10 sm:w-10"
              >
                <ChevronRight size={22} />
              </button>

              <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2.5">
                {slides.map((slide, index) => (
                  <button
                    key={`dot-${index}-${slide.image}`}
                    type="button"
                    onClick={() => setCurrentSlide(index)}
                    aria-label={`${index + 1} নম্বর ছবি দেখুন`}
                    aria-current={index === currentSlide ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all ${
                      index === currentSlide ? 'w-7 bg-orange-500' : 'w-2.5 bg-orange-200 hover:bg-orange-400'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <Link
          href="/products"
          className="group relative hidden min-h-[394px] overflow-hidden rounded-lg bg-orange-100 shadow-sm lg:block"
        >
          <Image
            src={sideImage}
            alt="বাদাম দুধসহ আমাদের জনপ্রিয় পণ্য"
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 1500px) 33vw, 500px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <p className="text-sm font-medium text-orange-100">প্রতিদিনের পছন্দের পণ্য</p>
            <p className="mt-1 text-2xl font-bold">বাজার এখন হাতের কাছেই</p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-md bg-orange-500 px-4 py-2 text-sm font-semibold transition-colors group-hover:bg-orange-600">
              সব পণ্য দেখুন <ArrowRight size={16} />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
