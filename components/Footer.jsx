'use client';

import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube,
  MessageCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
  Banknote,
} from 'lucide-react';
import { useSiteData } from '@/lib/SiteDataContext';

const socialIcons = {
  facebook: Facebook,
  twitter: Twitter,
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
  whatsapp: MessageCircle,
};

const shopLinks = [
  { href: '/products', label: 'সব পণ্য' },
  { href: '/wishlist', label: 'উইশলিস্ট' },
  { href: '/cart', label: 'কার্ট' },
  { href: '/track-order', label: 'ট্র্যাক অর্ডার' },
  { href: '/auth/login', label: 'সাইন ইন' },
];

const supportLinks = [
  { href: '/faq', label: 'সাধারণ জিজ্ঞাসা' },
  { href: '/return-policy', label: 'রিটার্ন নীতি' },
  { href: '/delivery-info', label: 'ডেলিভারির তথ্য' },
  { href: '/contact', label: 'যোগাযোগ করুন' },
  { href: '/privacy-policy', label: 'গোপনীয়তা নীতি' },
  { href: '/terms-of-service', label: 'পরিষেবার শর্তাবলী' },
];

const trustItems = [
  { icon: Truck, title: 'দ্রুত ডেলিভারি', desc: 'সারা দেশে দ্রুত পৌঁছে দেওয়া' },
  { icon: Banknote, title: 'ক্যাশ অন ডেলিভারি', desc: 'পণ্য হাতে পেয়ে পেমেন্ট' },
  { icon: ShieldCheck, title: 'নিরাপদ পেমেন্ট', desc: 'SSL দিয়ে সুরক্ষিত' },
  { icon: RotateCcw, title: 'সহজ রিটার্ন', desc: '৭ দিনের মধ্যে রিটার্ন' },
];

export default function Footer() {
  const { settings, categories } = useSiteData();
  const s = settings || {};

  const topCategories = (categories || [])
    .filter((c) => !c.parent)
    .slice(0, 6);

  const socials = ['facebook', 'twitter', 'instagram', 'linkedin', 'youtube', 'whatsapp']
    .map((platform) => ({
      platform,
      url: s[platform],
      Icon: socialIcons[platform],
    }))
    .filter((item) => item.url && item.Icon);

  const logoSrc = (s.logo && s.logo.trim()) ? s.logo : '/images/logoEliteStore.jpg';

  return (
    <footer className="bg-gradient-to-b from-stone-900 to-stone-950 text-stone-100 relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/40 to-transparent" />
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-orange-600/10 blur-3xl"></div>
      <div className="pointer-events-none absolute -bottom-40 left-0 h-96 w-96 rounded-full bg-stone-600/10 blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-14 pb-8">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-x-6 gap-y-10 sm:gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center space-x-2.5 mb-4">
              <div className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0 shadow-md bg-stone-800 ring-1 ring-white/10">
                <img
                  src={logoSrc}
                  alt={s.siteName || 'Logo'}
                  className="w-full h-full object-cover object-center"
                  draggable="false"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.style.display = 'none';
                    const el = e.currentTarget.parentElement;
                    el.classList.add('flex', 'items-center', 'justify-center');
                    el.innerHTML = '<span class="text-white font-bold text-base">' + (s.logoLetter || 'E') + '</span>';
                  }}
                />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {s.siteName || s.siteNameEnglish || 'Elite Store'}
              </span>
            </Link>
            <p className="text-stone-400 text-sm mb-5 leading-relaxed max-w-xs">
              {s.tagline || 'প্রিমিয়াম মানের পণ্য এবং অসাধারণ শপিং অভিজ্ঞতার গন্তব্য।'}
            </p>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {socials.map(({ platform, url, Icon }) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="h-10 w-10 rounded-full bg-white/5 ring-1 ring-white/10 flex items-center justify-center text-stone-400 hover:text-white hover:bg-orange-600 hover:ring-orange-600 transition-all duration-300 hover:-translate-y-0.5"
                    aria-label={platform}
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-bold text-white mb-5 text-base">
              কেনাকাটা
              <span className="mt-2 block w-8 h-0.5 bg-orange-500 rounded-full"></span>
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white hover:pl-1 transition-all duration-200 inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          {topCategories.length > 0 && (
            <div>
              <h4 className="font-bold text-white mb-5 text-base">
                জনপ্রিয় ক্যাটাগরি
                <span className="mt-2 block w-8 h-0.5 bg-orange-500 rounded-full"></span>
              </h4>
              <ul className="space-y-3 text-sm text-stone-400">
                {topCategories.map((cat) => (
                  <li key={cat._id}>
                    <Link
                      href={`/products?category=${encodeURIComponent(cat.name)}`}
                      className="hover:text-white hover:pl-1 transition-all duration-200 inline-block"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Support */}
          <div>
            <h4 className="font-bold text-white mb-5 text-base">
              সহায়তা ও তথ্য
              <span className="mt-2 block w-8 h-0.5 bg-orange-500 rounded-full"></span>
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-white hover:pl-1 transition-all duration-200 inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-white mb-5 text-base">
              যোগাযোগ
              <span className="mt-2 block w-8 h-0.5 bg-orange-500 rounded-full"></span>
            </h4>
            <ul className="space-y-4 text-sm text-stone-400">
              {s.address && (
                <li className="flex items-start gap-3">
                  <MapPin size={17} className="text-orange-500 mt-0.5 shrink-0" />
                  <span className="leading-relaxed">{s.address}</span>
                </li>
              )}
              {s.phone && (
                <li className="flex items-center gap-3">
                  <Phone size={17} className="text-orange-500 shrink-0" />
                  <a
                    href={`tel:${s.phoneEnglish || s.phone}`}
                    className="hover:text-white transition-colors duration-200"
                  >
                    {s.phone}
                  </a>
                </li>
              )}
              {s.email && (
                <li className="flex items-center gap-3">
                  <Mail size={17} className="text-orange-500 shrink-0" />
                  <a
                    href={`mailto:${s.email}`}
                    className="hover:text-white transition-colors duration-200 break-all"
                  >
                    {s.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Trust bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-6 mb-8 border-y border-white/10">
          {trustItems.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-orange-600/10 ring-1 ring-orange-500/20 flex items-center justify-center shrink-0">
                <Icon size={18} className="text-orange-500" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white leading-tight">{title}</p>
                <p className="text-xs text-stone-500 mt-0.5 truncate">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <p className="text-stone-500 text-sm order-3 md:order-1">
            {s.copyright || `© ${new Date().getFullYear()} ইলিট স্টোর। সকল অধিকার সংরক্ষিত।`}
          </p>
          <div className="flex items-center gap-6 text-sm text-stone-500 order-1 md:order-2">
            <Link href="/privacy-policy" className="hover:text-white transition-colors duration-200">
              গোপনীয়তা নীতি
            </Link>
            <span className="h-3 w-px bg-stone-700"></span>
            <Link href="/terms-of-service" className="hover:text-white transition-colors duration-200">
              শর্তাবলী
            </Link>
          </div>
          <p className="text-stone-500 text-sm order-2 md:order-3">
            {s.footerTagline || 'দ্বারা পরিচালিত'}
          </p>
        </div>
      </div>
    </footer>
  );
}
