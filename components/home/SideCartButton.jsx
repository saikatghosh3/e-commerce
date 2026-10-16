'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CART_UPDATED_EVENT, getCartCount, readCart } from '@/lib/cart';

export default function SideCartButton() {
  const [cartCount, setCartCount] = useState(0);
  const [subtotal, setSubtotal] = useState(0);

  useEffect(() => {
    let requestId = 0;

    const updateCart = async () => {
      const currentRequestId = ++requestId;
      const cart = readCart();
      setCartCount(getCartCount(cart));

      if (cart.length === 0) {
        setSubtotal(0);
        return;
      }

      setSubtotal(null);

      try {
        const response = await fetch('/api/products/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: cart.map((item) => item.productId) }),
        });

        if (!response.ok) {
          throw new Error(`Product lookup failed with status ${response.status}`);
        }

        const data = await response.json();
        if (!data.success || !Array.isArray(data.products)) {
          throw new Error(data.message || 'Product lookup returned an invalid response');
        }

        const products = new Map(data.products.map((product) => [product._id, product]));
        const nextSubtotal = cart.reduce((total, item) => {
          const product = products.get(item.productId);
          if (!product) return total;

          const price = Number(product.price) || 0;
          const discount = Number(product.discount) || 0;
          return total + (price - (price * discount) / 100) * item.quantity;
        }, 0);

        if (currentRequestId === requestId) {
          setSubtotal(nextSubtotal);
        }
      } catch (error) {
        console.error('Error updating side cart total:', error);
        if (currentRequestId === requestId) {
          setSubtotal(null);
        }
      }
    };

    updateCart();
    window.addEventListener(CART_UPDATED_EVENT, updateCart);
    window.addEventListener('storage', updateCart);

    return () => {
      requestId += 1;
      window.removeEventListener(CART_UPDATED_EVENT, updateCart);
      window.removeEventListener('storage', updateCart);
    };
  }, []);

  return (
    <Link
      href="/cart"
      aria-label={`কার্টে ${cartCount} টি পণ্য, মোট ${subtotal === null ? 'হিসাব হচ্ছে' : `${subtotal.toFixed(2)} টাকা`}`}
      className="fixed right-0 top-[30%] z-40 h-[88px] w-[62px] overflow-hidden transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
    >
      <Image
        src="/images/sidecartbutton.png"
        alt=""
        width={117}
        height={152}
        sizes="117px"
        className="pointer-events-none absolute left-[-55px] top-[-28px] max-w-none"
        priority
      />
      <span className="absolute left-0 top-9 flex h-[18px] w-[62px] items-center justify-center overflow-hidden bg-[#f48721] text-[11px] font-semibold leading-none text-white">
        {cartCount} {cartCount === 1 ? 'Item' : 'Items'}
      </span>
      <span className="absolute left-0 top-16 flex h-5 w-[62px] items-center justify-center overflow-hidden bg-white text-[13px] font-bold leading-none text-orange-600">
        {subtotal === null ? '৳--' : `৳${subtotal.toFixed(2)}`}
      </span>
    </Link>
  );
}
