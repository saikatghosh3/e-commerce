'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, Loader2, ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { showSuccess, showError } from '@/components/ToastUtils';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => { if (data.success) setSettings(data.settings); })
      .catch(() => {});
  }, []);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = formData.email.trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      showError('Enter a valid email address');
      return;
    }
    if (!formData.password) {
      showError('Password is required');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password: formData.password }),
      });

      if (response.status === 429) {
        showError('Too many attempts. Please wait a moment and try again.');
        return;
      }

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        showSuccess('সাইন ইন সফল হয়েছে');
        const params = new URLSearchParams(window.location.search);
        const redirectTo = params.get('redirect');
        router.push(redirectTo && redirectTo.startsWith('/') ? redirectTo : '/');
      } else {
        showError(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      showError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Branding panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-600 via-orange-700 to-orange-900 p-12 text-white">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl"></div>
        <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-orange-950/40 blur-3xl"></div>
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
            <div className="h-11 w-11 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/30 backdrop-blur">
              <img
                src={settings?.logo?.trim() || '/images/logoEliteStore.jpg'}
                alt={settings?.siteNameEnglish || 'Elite Store'}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.innerHTML = '<span class="flex h-full w-full items-center justify-center text-lg font-bold text-white">' + (settings?.logoLetterEnglish || 'E') + '</span>';
                }}
              />
            </div>
            <span className="text-xl font-semibold tracking-tight">
              {settings?.siteNameEnglish || 'Elite Store'}
            </span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Welcome back to your store account.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-orange-100/90">
            Sign in to track orders, save your favorites and enjoy a faster,
            personalized checkout every time.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: Truck, text: 'Fast delivery on every order' },
              { icon: ShieldCheck, text: 'Secure & protected account' },
              { icon: RotateCcw, text: 'Easy returns within 7 days' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-orange-50/95">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon size={17} />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-orange-200/80">
          © {new Date().getFullYear()} {settings?.siteNameEnglish || 'Elite Store'}. All rights reserved.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile header */}
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <div className="mb-3 h-16 w-16 overflow-hidden rounded-full bg-white shadow-md ring-1 ring-gray-200">
              <img
                src={settings?.logo?.trim() || '/images/logoEliteStore.jpg'}
                alt={settings?.siteNameEnglish || 'Elite Store'}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.innerHTML = '<span class="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-500 to-orange-700 text-xl font-bold text-white">' + (settings?.logoLetterEnglish || 'E') + '</span>';
                }}
              />
            </div>
            <span className="text-lg font-semibold text-gray-900">
              {settings?.siteNameEnglish || 'Elite Store'}
            </span>
          </div>

          <div className="rounded-2xl border border-gray-200/80 bg-white p-7 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_-12px_rgba(16,24,40,0.12)] sm:p-9">
            <div className="mb-7">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Sign in</h1>
              <p className="mt-1.5 text-sm text-gray-500">
                Enter your credentials to access your account.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    id="password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex cursor-pointer items-center gap-2 text-gray-600">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  Remember me
                </label>
                <Link
                  href="#"
                  className="font-medium text-orange-600 transition hover:text-orange-700"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? 'Signing in...' : 'Sign in'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200"></div>
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">or</span>
              <div className="h-px flex-1 bg-gray-200"></div>
            </div>

            {/* Social Login */}
            <button className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
              </svg>
              Continue with Google
            </button>

            {/* Footer */}
            <p className="mt-7 text-center text-sm text-gray-500">
              Don&apos;t have an account?{' '}
              <Link
                href="/auth/register"
                className="font-semibold text-orange-600 transition hover:text-orange-700"
              >
                Create account
              </Link>
            </p>
          </div>

          {/* Help Text */}
          <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3 text-center text-xs text-gray-500">
            <p className="font-medium text-gray-600">Demo admin credentials</p>
            <p className="mt-1">
              Email: <span className="font-mono text-gray-700">admin@elitestore.com</span>
            </p>
            <p>
              Password: <span className="font-mono text-gray-700">admin123</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
