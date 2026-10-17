'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Loader2, ArrowRight, ShieldCheck, Tag, Sparkles } from 'lucide-react';
import { showSuccess, showError } from '@/components/ToastUtils';

export default function RegisterPage() {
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
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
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

    const name = formData.name.trim();
    const email = formData.email.trim();

    if (name.length < 2) {
      showError('Name must be at least 2 characters');
      return;
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      showError('Enter a valid email address');
      return;
    }
    if (formData.password.length < 8) {
      showError('Password must be at least 8 characters');
      return;
    }
    if (!/[a-zA-Z]/.test(formData.password)) {
      showError('Password must contain at least one letter');
      return;
    }
    if (!/[0-9]/.test(formData.password)) {
      showError('Password must contain at least one number');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password: formData.password, confirmPassword: formData.confirmPassword }),
      });

      if (response.status === 429) {
        showError('Too many attempts. Please wait a while and try again.');
        return;
      }

      const data = await response.json();

      if (data.success) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        showSuccess('Account created successfully!');
        router.push('/');
      } else {
        showError(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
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
            Join {settings?.siteNameEnglish || 'Elite Store'} today.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-orange-100/90">
            Create a free account to unlock member-only deals, faster checkout
            and a shopping experience built around you.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: Sparkles, text: 'Exclusive member-only offers' },
              { icon: Tag, text: 'Early access to new arrivals' },
              { icon: ShieldCheck, text: 'Safe & secure sign up' },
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
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Create account</h1>
              <p className="mt-1.5 text-sm text-gray-500">
                Fill in the details below to get started.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                </div>
              </div>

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
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Re-enter password"
                    className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-orange-500 focus:outline-none focus:ring-4 focus:ring-orange-500/10"
                    required
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-600">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  required
                />
                <span>
                  I agree to the{' '}
                  <Link
                    href="#"
                    className="font-medium text-orange-600 transition hover:text-orange-700"
                  >
                    Terms &amp; Conditions
                  </Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 focus:outline-none focus:ring-4 focus:ring-orange-500/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                {loading ? 'Creating account...' : 'Create account'}
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            {/* Footer */}
            <p className="mt-7 text-center text-sm text-gray-500">
              Already have an account?{' '}
              <Link
                href="/auth/login"
                className="font-semibold text-orange-600 transition hover:text-orange-700"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
