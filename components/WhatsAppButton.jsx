'use client';

import { useSiteData } from '@/lib/SiteDataContext';

export default function WhatsAppButton() {
  const { settings } = useSiteData();
  const whatsappUrl = settings?.whatsapp || 'https://wa.me/';

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
      className="group fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-6 z-[9998] flex h-14 w-14 items-center justify-center rounded-full bg-orange-600 text-white shadow-[0_4px_20px_rgba(234,88,12,0.4)] transition-all duration-300 hover:scale-110 hover:bg-orange-700 hover:shadow-[0_6px_28px_rgba(234,88,12,0.55)] active:scale-95 md:bottom-6"
    >
      <span className="absolute inset-0 rounded-full bg-orange-500 animate-ping opacity-20" />
      <svg
        viewBox="0 0 32 32"
        className="relative h-7 w-7 fill-current drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
        aria-hidden="true"
      >
        <path d="M16.001 2.667c-7.364 0-13.334 5.97-13.334 13.334 0 2.348.614 4.642 1.78 6.667L2.667 29.333l6.85-1.773a13.28 13.28 0 006.484 1.667c7.364 0 13.334-5.97 13.334-13.334S23.365 2.667 16.001 2.667zm0 24.267a11 11 0 01-5.617-1.533l-.403-.24-4.067 1.06 1.08-3.967-.26-.413A10.98 10.98 0 015 16c0-6.103 4.977-11.067 11.001-11.067S27.067 9.897 27.067 16 22.124 26.933 16.001 26.933zm6.067-8.28c-.333-.167-1.97-.973-2.277-1.083-.307-.11-.53-.167-.753.167s-.86 1.083-1.053 1.307c-.193.223-.387.25-.72.083-.333-.167-1.407-.518-2.68-1.653-.993-.883-1.663-1.973-1.857-2.307-.193-.333-.02-.513.147-.68.15-.15.333-.387.5-.58.167-.193.223-.333.333-.557.11-.223.055-.417-.028-.583-.083-.167-.753-1.82-1.03-2.49-.27-.65-.543-.563-.753-.573-.193-.01-.417-.01-.64-.01s-.583.083-.89.417c-.307.333-1.17 1.143-1.17 2.79s1.197 3.24 1.363 3.46c.167.223 2.357 3.6 5.713 5.05.8.345 1.423.55 1.907.705.803.255 1.533.22 2.113.133.647-.097 1.97-.807 2.247-1.587.277-.78.277-1.45.193-1.587-.083-.137-.307-.22-.64-.387z" />
      </svg>
    </a>
  );
}
