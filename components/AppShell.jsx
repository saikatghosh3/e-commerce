'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Header from '@/components/Header';
import { Toaster } from 'react-hot-toast';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';
import ScrollToTopClient from './home/ScrollToTopClient';
import WhatsAppButton from '@/components/WhatsAppButton';

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  // Firefox-e CSS -webkit-user-drag kaj kore na, tai JS diye block
  useEffect(() => {
    const preventDrag = (e) => {
      const target = e.target;
      if (target && target.tagName === 'IMG') {
        e.preventDefault();
      }
    };
    document.addEventListener('dragstart', preventDrag);
    return () => document.removeEventListener('dragstart', preventDrag);
  }, []);

  if (isAdminRoute) {
    return children;
  }

  return (
    <>
      <Header />
      <Toaster position="top-right" />
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <main>{children}</main>
        <Footer />
      </div>
      <MobileBottomNav />
      <ScrollToTopClient />
      <WhatsAppButton />
    </>
  );
}
