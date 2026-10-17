'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Toaster } from 'react-hot-toast';
import {
  Mail,
  Lock,
  Loader2,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  Package,
  ShoppingCart,
  BarChart3,
} from 'lucide-react';
import { showSuccess, showError } from '@/components/ToastUtils';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState(null);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      router.replace('/admin/dashboard');
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setSettings(data.settings);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      const message = 'সঠিক ইমেইল ঠিকানা লিখুন';
      setError(message);
      showError(message);
      return;
    }
    if (!password) {
      const message = 'পাসওয়ার্ড লিখুন';
      setError(message);
      showError(message);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      if (res.status === 429) {
        const message = 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।';
        setError(message);
        showError(message);
        return;
      }

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        localStorage.setItem('adminUser', JSON.stringify(data.user));
        showSuccess('লগইন সফল হয়েছে');
        router.push('/admin/dashboard');
      } else {
        const message = data.message || 'লগইন ব্যর্থ হয়েছে';
        setError(message);
        showError(message);
      }
    } catch (err) {
      console.error('Admin login error:', err);
      const message = 'সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।';
      setError(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin h-10 w-10 rounded-full border-2 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  const logoSrc = settings?.logo?.trim() || '/images/logoEliteStore.jpg';
  const siteName = settings?.siteNameEnglish || 'Elite Store';

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      <Toaster position="top-right" />

      {/* Branding panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-gray-950 p-12 text-white">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-orange-600/20 blur-3xl"></div>
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-orange-800/10 blur-3xl"></div>
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        ></div>

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="h-11 w-11 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur">
              {!logoError ? (
                <img
                  src={logoSrc}
                  alt={siteName}
                  className="h-full w-full object-cover"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-500 to-orange-700 text-lg font-bold text-white">
                  {settings?.logoLetterEnglish || 'A'}
                </span>
              )}
            </div>
            <span className="text-xl font-semibold tracking-tight">
              {siteName} <span className="text-orange-400">Admin</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3.5 py-1.5 text-xs font-medium text-orange-300">
            <ShieldCheck size={14} />
            নিরাপদ অ্যাডমিন প্যানেল
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            আপনার স্টোর পরিচালনা করুন একটি জায়গা থেকেই।
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            পণ্য, অর্ডার, কাস্টমার ও বিক্রয় সবকিছু তদারকি করুন এই কন্ট্রোল
            প্যানেল থেকে।
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: Package, text: 'পণ্য ও স্টক ব্যবস্থাপনা' },
              { icon: ShoppingCart, text: 'অর্ডার ও রিফান্ড তদারকি' },
              { icon: BarChart3, text: 'বিক্রয় ও অ্যানালিটিক্স' },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-3 text-sm text-slate-200"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon size={17} />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} {siteName}. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <div className="mb-3 h-16 w-16 overflow-hidden rounded-full bg-white shadow-md ring-1 ring-gray-200">
              {!logoError ? (
                <img
                  src={logoSrc}
                  alt={siteName}
                  className="h-full w-full object-cover"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-500 to-orange-700 text-xl font-bold text-white">
                  {settings?.logoLetterEnglish || 'A'}
                </span>
              )}
            </div>
            <span className="text-lg font-semibold text-gray-900">
              {siteName} <span className="text-orange-600">Admin</span>
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-7 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_-12px_rgba(16,24,40,0.12)] sm:p-9">
            <div className="mb-7">
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                <ShieldCheck size={13} />
                প্রোটেক্টেড এরিয়া
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                অ্যাডমিন লগইন
              </h1>
              <p className="mt-1.5 text-sm text-gray-500">
                কন্ট্রোল প্যানেলে প্রবেশ করতে আপনার ক্রেডেনশিয়াল দিন
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  ইমেইল ঠিকানা
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    placeholder="admin@gmail.com"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  পাসওয়ার্ড
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-11 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখান'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 transition hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? 'প্রবেশ করা হচ্ছে...' : 'ড্যাশবোর্ডে প্রবেশ করুন'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <div className="mt-7 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-center text-xs text-gray-500">
              <p className="font-medium text-gray-600">ডেমো ক্রেডেনশিয়াল</p>
              <p className="mt-1">
                ইমেইল:{' '}
                <span className="font-mono text-gray-700">admin@gmail.com</span>
              </p>
              <p>
                পাসওয়ার্ড:{' '}
                <span className="font-mono text-gray-700">Admin@123456</span>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-gray-500">
            সুরক্ষিত এরিয়া —{' '}
            <Link
              href="/"
              className="font-medium text-orange-600 transition hover:text-orange-700"
            >
              দোকানে ফিরে যান
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
