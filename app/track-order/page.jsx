'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  PackageSearch, Package, RefreshCw, Check, Clock,
  MapPin, Phone, Truck, Search, X, AlertCircle,
} from 'lucide-react';
import { useSelector } from 'react-redux';

const TRACKING_STEPS = [
  { key: 'pending', label: 'অর্ডার প্লেস হয়েছে', icon: Clock },
  { key: 'processing', label: 'অর্ডার প্রসেস হচ্ছে', icon: Package },
  { key: 'shipped', label: 'পার্সেল পাঠানো হয়েছে', icon: Truck },
  { key: 'delivered', label: 'অর্ডার ডেলিভার হয়েছে', icon: Check },
];

const STATUS_INDEX = { pending: 0, processing: 1, shipped: 2, delivered: 3 };

const getStatusColor = (s) => ({
  pending: 'bg-amber-100 text-amber-700',
  processing: 'bg-orange-100 text-orange-700',
  shipped: 'bg-rose-500 text-white',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}[s] || 'bg-gray-100 text-gray-700');

const getStatusLabel = (s) => ({
  pending: 'পেন্ডিং',
  processing: 'প্রসেসিং',
  shipped: 'শিপড',
  delivered: 'ডেলিভারড',
  cancelled: 'ক্যান্সেলড',
}[s] || s);

const getPaymentLabel = (order) => {
  if (order?.paymentStatus === 'completed') return 'পেমেন্ট সম্পন্ন';
  if (order?.paymentStatus === 'failed') return 'পেমেন্ট ব্যর্থ';
  if (order?.paymentStatus === 'refunded') return 'রিফান্ড হয়েছে';
  return 'পেমেন্ট বাকি';
};

const getPaymentColor = (s) => ({
  completed: 'text-green-700 bg-green-50',
  failed: 'text-red-700 bg-red-50',
  refunded: 'text-amber-700 bg-amber-50',
}[s] || 'text-amber-700 bg-amber-50');

const getMethodLabel = (m) => (m === 'cod' ? 'ক্যাশ অন ডেলিভারি' : 'অনলাইন পেমেন্ট');

const formatDate = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString(); } catch { return ''; }
};

const formatTime = (d) => {
  if (!d) return '';
  try { return new Date(d).toLocaleTimeString(); } catch { return ''; }
};

export default function TrackOrderPage() {
  const router = useRouter();
  const { token, isAuthenticated } = useSelector((s) => s.auth);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const fetchingRef = useRef(false);

  const fetchOrders = useCallback(async (silent = false) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    if (silent) setRefreshing(true);
    try {
      const t = token || localStorage.getItem('token');
      const res = await fetch('/api/orders/my-orders', {
        headers: { Authorization: `Bearer ${t}` },
      });
      if (res.status === 401) {
        router.push('/auth/login?redirect=/track-order');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders || []);
        setLastUpdated(new Date());
      }
    } catch { }
    finally {
      fetchingRef.current = false;
      setRefreshing(false);
      setLoading(false);
    }
  }, [router, token]);

  useEffect(() => {
    const t = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!isAuthenticated && (!t || !u)) {
      router.push('/auth/login?redirect=/track-order');
      return;
    }
    fetchOrders();
    const interval = setInterval(() => fetchOrders(true), 30000);
    const onFocus = () => fetchOrders(true);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [isAuthenticated, fetchOrders]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredOrders = normalizedQuery
    ? orders.filter((o) =>
        (o.orderNumber || '').toLowerCase().includes(normalizedQuery) ||
        (o.items || []).some((it) => (it.name || '').toLowerCase().includes(normalizedQuery))
      )
    : orders;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto bg-orange-50 border border-orange-100 rounded-2xl flex items-center justify-center mb-3">
            <PackageSearch size={28} className="text-orange-600" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">অর্ডার ট্র্যাক করুন</h1>
          <p className="text-gray-500 mt-2 text-sm sm:text-base">
            আপনার অর্ডারের সর্বশেষ অবস্থা এখানে দেখুন। অ্যাডমিন প্যানেল থেকে আপডেট হলে এটি অটোমেটিক আপডেট হবে।
          </p>
        </div>

        {orders.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="অর্ডার নম্বর বা পণ্যের নাম দিয়ে খুঁজুন..."
                className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
                  aria-label="সার্চ ক্লিয়ার"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              onClick={() => fetchOrders(true)}
              disabled={refreshing}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-gray-700 hover:border-orange-300 hover:text-orange-600 transition disabled:opacity-60"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              রিফ্রেশ
            </button>
          </div>
        )}

        {orders.length > 0 && lastUpdated && (
          <p className="text-xs text-gray-400 mb-6 text-center sm:text-left">
            সর্বশেষ আপডেট: {formatTime(lastUpdated)} · ৩০ সেকেন্ড পর পর অটো রিফ্রেশ চালু আছে
          </p>
        )}

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border p-12 text-center">
            <Package size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 text-lg mb-4">
              {orders.length === 0 ? 'এখনো কোনো অর্ডার নেই' : 'এই সার্চে কোনো অর্ডার পাওয়া যায়নি'}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center bg-gradient-to-r from-orange-600 to-orange-700 text-white px-6 py-3 rounded-xl font-semibold hover:from-orange-700 hover:to-orange-800 transition shadow-md"
            >
              কেনাকাটা শুরু করুন
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const isCancelled = order.orderStatus === 'cancelled';
              const currentIndex = STATUS_INDEX[order.orderStatus] ?? 0;
              return (
                <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-gray-900">{order.orderNumber}</p>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Clock size={14} />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-2.5 py-0.5 text-xs rounded font-medium ${getStatusColor(order.orderStatus)}`}>
                        {getStatusLabel(order.orderStatus)}
                      </span>
                      <p className="text-xl font-bold text-orange-600 mt-1.5">৳{Number(order.totalAmount || 0).toFixed(2)}</p>
                    </div>
                  </div>

                  {order.items && order.items.length > 0 && (
                    <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex flex-wrap items-center gap-3">
                      {order.items.slice(0, 4).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          {item.image && (
                            <img src={item.image} alt="" className="w-10 h-10 rounded-lg object-cover border" />
                          )}
                          <div className="hidden sm:block">
                            <p className="text-gray-700 font-medium truncate max-w-[150px]">{item.name}</p>
                            <p className="text-xs text-gray-400">x{item.quantity}</p>
                          </div>
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <span className="text-xs text-gray-400">+{order.items.length - 4} টি আরও</span>
                      )}
                    </div>
                  )}

                  <div className="p-4 sm:p-5 bg-slate-50/60">
                    {isCancelled ? (
                      <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4">
                        <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-red-700">অর্ডারটি বাতিল করা হয়েছে</p>
                          {order.cancelReason && (
                            <p className="text-xs text-red-600 mt-1">কারণ: {order.cancelReason}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <ol className="space-y-0">
                        {TRACKING_STEPS.map((step, i) => {
                          const StepIcon = step.icon;
                          const done = i < currentIndex || order.orderStatus === 'delivered';
                          const current = !done && i === currentIndex;
                          const isLastStep = i === TRACKING_STEPS.length - 1;
                          return (
                            <li key={step.key} className="flex gap-3">
                              <div className="flex flex-col items-center">
                                <div
                                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 ${
                                    done
                                      ? 'bg-green-500 border-green-500 text-white'
                                      : current
                                        ? 'bg-orange-500 border-orange-500 text-white ring-4 ring-orange-100'
                                        : 'bg-white border-gray-200 text-gray-300'
                                  }`}
                                >
                                  {done ? <Check size={14} /> : <StepIcon size={14} />}
                                </div>
                                {!isLastStep && (
                                  <div className={`w-0.5 h-10 ${i < currentIndex || order.orderStatus === 'delivered' ? 'bg-green-500' : 'bg-gray-200'}`} />
                                )}
                              </div>
                              <div className={isLastStep ? 'pb-0' : 'pb-4'}>
                                <p className={`text-sm font-semibold leading-tight ${done || current ? 'text-gray-900' : 'text-gray-400'}`}>
                                  {step.label}
                                </p>
                                {current && (
                                  <p className="text-xs text-orange-600 mt-0.5">চলছে...</p>
                                )}
                                {i === 0 && (
                                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-slate-100 flex flex-wrap gap-x-6 gap-y-2 text-xs text-gray-600">
                    {order.shippingAddress?.phone && (
                      <span className="flex items-center gap-1.5">
                        <Phone size={12} className="text-gray-400" />
                        {order.shippingAddress.phone}
                      </span>
                    )}
                    {(order.shippingAddress?.city || order.shippingAddress?.state) && (
                      <span className="flex items-center gap-1.5">
                        <MapPin size={12} className="text-gray-400" />
                        {[order.shippingAddress.city, order.shippingAddress.state].filter(Boolean).join(', ')}
                      </span>
                    )}
                    <span>{getMethodLabel(order.paymentMethod)}</span>
                    <span className={`px-2 py-0.5 rounded font-medium ${getPaymentColor(order.paymentStatus)}`}>
                      {getPaymentLabel(order)}
                    </span>
                    {order.refundStatus === 'requested' && (
                      <span className="px-2 py-0.5 rounded font-medium text-amber-700 bg-amber-50">রিফান্ড রিকোয়েস্ট পেন্ডিং</span>
                    )}
                    {order.refundStatus === 'approved' && (
                      <span className="px-2 py-0.5 rounded font-medium text-green-700 bg-green-50">রিফান্ড অনুমোদিত</span>
                    )}
                    {order.refundStatus === 'rejected' && (
                      <span className="px-2 py-0.5 rounded font-medium text-red-700 bg-red-50">রিফান্ড প্রত্যাখ্যাত</span>
                    )}
                    {order.cancelRequested && order.orderStatus === 'cancelled' && (
                      <span className="px-2 py-0.5 rounded font-medium text-red-700 bg-red-50">ক্যান্সেল রিকোয়েস্ট করা</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/profile" className="text-sm text-orange-600 hover:text-orange-700 font-medium">
            অর্ডার ম্যানেজ ও প্রোফাইল →
          </Link>
        </div>
      </div>
    </div>
  );
}
