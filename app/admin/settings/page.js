'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import { Save, Upload, Loader2, Plus } from 'lucide-react';
import { showSuccess, showError } from '@/components/ToastUtils';

const DEFAULT_HERO_SLIDES = [
  { image: '/images/hero1.png', alt: 'প্রথম হিরো ব্যানার' },
  { image: '/images/heo2.png', alt: 'দ্বিতীয় হিরো ব্যানার' },
  { image: '/images/vegetables.jpg', alt: 'তৃতীয় হিরো ব্যানার' },
];

const DEFAULT_HERO_SIDE_IMAGE = '/images/Badam milk.jpg';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    siteName: '',
    siteNameEnglish: '',
    logo: '',
    logoLetter: '',
    logoLetterEnglish: '',
    tagline: '',
    description: '',
    email: '',
    phone: '',
    phoneEnglish: '',
    address: '',
    addressEnglish: '',
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    whatsapp: '',
    copyright: '',
    footerTagline: '',
    favicon: '',
    heroSlides: DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
    heroSideImage: DEFAULT_HERO_SIDE_IMAGE,
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        const s = data.settings;
        setForm({
          siteName: s.siteName || '',
          siteNameEnglish: s.siteNameEnglish || '',
          logo: s.logo || '',
          logoLetter: s.logoLetter || '',
          logoLetterEnglish: s.logoLetterEnglish || '',
          tagline: s.tagline || '',
          description: s.description || '',
          email: s.email || '',
          phone: s.phone || '',
          phoneEnglish: s.phoneEnglish || '',
          address: s.address || '',
          addressEnglish: s.addressEnglish || '',
          facebook: s.facebook || '',
          twitter: s.twitter || '',
          instagram: s.instagram || '',
          linkedin: s.linkedin || '',
          youtube: s.youtube || '',
          whatsapp: s.whatsapp || '',
          copyright: s.copyright || '',
          footerTagline: s.footerTagline || '',
          favicon: s.favicon || '',
          heroSlides:
            Array.isArray(s.heroSlides) && s.heroSlides.length > 0
              ? s.heroSlides.map((slide) => ({
                  image: slide?.image || '',
                  alt: slide?.alt || '',
                }))
              : DEFAULT_HERO_SLIDES.map((slide) => ({ ...slide })),
          heroSideImage: s.heroSideImage || DEFAULT_HERO_SIDE_IMAGE,
        });
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      showError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setForm((prev) => ({ ...prev, logo: data.url }));
        showSuccess('Logo uploaded');
      } else {
        showError(data.message || 'Upload failed');
      }
    } catch (err) {
      showError('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleFaviconUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setForm((prev) => ({ ...prev, favicon: data.url }));
        showSuccess('Favicon uploaded');
      } else {
        showError(data.message || 'Upload failed');
      }
    } catch (err) {
      showError('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSlideChange = (index, field, value) => {
    setForm((prev) => {
      const slides = prev.heroSlides.map((slide, i) =>
        i === index ? { ...slide, [field]: value } : slide
      );
      return { ...prev, heroSlides: slides };
    });
  };

  const handleSlideUpload = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        handleSlideChange(index, 'image', data.url);
        showSuccess('Slide image uploaded');
      } else {
        showError(data.message || 'Upload failed');
      }
    } catch (err) {
      showError('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const addSlide = () => {
    setForm((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, { image: '', alt: '' }],
    }));
  };

  const removeSlide = (index) => {
    setForm((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, i) => i !== index),
    }));
  };

  const handleSideImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setForm((prev) => ({ ...prev, heroSideImage: data.url }));
        showSuccess('Side banner uploaded');
      } else {
        showError(data.message || 'Upload failed');
      }
    } catch (err) {
      showError('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        showSuccess('Settings saved successfully');
      } else {
        showError(data.message || 'Failed to save');
      }
    } catch (err) {
      showError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64"><Loader2 className="animate-spin" size={32} /></div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Site Settings</h1>
          <p className="text-gray-500 mt-1">Manage site name, logo, footer information and more</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Brand Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-3">Brand</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Site Name (Bengali)</label>
                <input name="siteName" value={form.siteName} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Site Name (English)</label>
                <input name="siteNameEnglish" value={form.siteNameEnglish} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo Letter (Bengali)</label>
                <input name="logoLetter" value={form.logoLetter} onChange={handleChange} maxLength={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Logo Letter (English)</label>
                <input name="logoLetterEnglish" value={form.logoLetterEnglish} onChange={handleChange} maxLength={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo Image</label>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-20 h-20 bg-gradient-to-br from-orange-600 to-orange-800 rounded-xl flex items-center justify-center shadow-md overflow-hidden">
                  {form.logo ? (
                    <img src={form.logo} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-2xl">{form.logoLetter || 'ই'}</span>
                  )}
                </div>
                <div className="flex-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition text-sm font-medium text-gray-700">
                    {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {uploading ? 'Uploading...' : 'Upload Logo'}
                    <input type="file" accept="image/*" onChange={handleLogoUpload} disabled={uploading} className="hidden" />
                  </label>
                  {form.logo && (
                    <button type="button" onClick={() => setForm((p) => ({ ...p, logo: '' }))} className="ml-2 text-sm text-red-600 hover:text-red-700">Remove</button>
                  )}
                  <p className="text-xs text-gray-400 mt-1">Leave empty to use text-based logo</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Favicon</label>
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden border border-gray-200">
                  {form.favicon ? (
                    <img src={form.favicon} alt="Favicon" className="w-full h-full object-cover" />
                  ) : (
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 4h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2m4-1v8m0 0l-3-3m3 3l3-3" /></svg>
                  )}
                </div>
                <div className="flex-1">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition text-sm font-medium text-gray-700">
                    <Upload size={16} />
                    Upload Favicon
                    <input type="file" accept="image/png,image/x-icon,image/svg+xml,image/jpeg,image/webp" onChange={handleFaviconUpload} className="hidden" />
                  </label>
                  {form.favicon && (
                    <button type="button" onClick={() => setForm((p) => ({ ...p, favicon: '' }))} className="ml-2 text-sm text-red-600 hover:text-red-700">Remove</button>
                  )}
                  <p className="text-xs text-gray-400 mt-1">Recommended: PNG 32x32 or ICO format</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tagline (Bengali)</label>
              <textarea name="tagline" value={form.tagline} onChange={handleChange} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description / Meta Description (English)</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm resize-none" />
            </div>
          </div>

          {/* Hero Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-3">Hero Section</h2>
            <p className="text-xs text-gray-400 -mt-2">
              Homepage hero slider images. Recommended: landscape ratio (e.g. 1200×500). Changes appear after saving.
            </p>

            <div className="space-y-4">
              {form.heroSlides.map((slide, index) => (
                <div key={index} className="flex items-start gap-4 rounded-lg border border-gray-200 bg-gray-50/50 p-4">
                  <div className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white">
                    {slide.image ? (
                      <img src={slide.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Upload size={20} className="text-gray-400" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Alt Text (Bengali)</label>
                    <input
                      value={slide.alt}
                      onChange={(e) => handleSlideChange(index, 'alt', e.target.value)}
                      placeholder="ছবির বর্ণনা (স্ক্রিন রিডার ও SEO-র জন্য)"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <div className="flex items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50">
                        {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                        {slide.image ? 'Change Image' : 'Upload Image'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleSlideUpload(e, index)}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                      {slide.image && (
                        <button
                          type="button"
                          onClick={() => removeSlide(index)}
                          className="text-xs font-medium text-red-600 hover:text-red-700"
                        >
                          Remove Slide
                        </button>
                      )}
                    </div>
                  </div>
                  <span className="mt-1 shrink-0 text-xs font-semibold text-gray-400">#{index + 1}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addSlide}
              disabled={form.heroSlides.length >= 6}
              className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              Add Slide ({form.heroSlides.length}/6)
            </button>

            <div className="border-t border-gray-100 pt-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">Side Banner Image (desktop right column)</label>
              <div className="flex items-start gap-4">
                <div className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                  {form.heroSideImage ? (
                    <img src={form.heroSideImage} alt="Side banner" className="h-full w-full object-cover" />
                  ) : (
                    <Upload size={20} className="text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
                    {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {uploading ? 'Uploading...' : 'Upload Side Banner'}
                    <input type="file" accept="image/*" onChange={handleSideImageUpload} disabled={uploading} className="hidden" />
                  </label>
                  {form.heroSideImage && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, heroSideImage: '' }))}
                      className="ml-2 text-sm font-medium text-red-600 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                  <p className="mt-1 text-xs text-gray-400">Shown on desktop only. Recommended: portrait/square ratio.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-3">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input name="email" value={form.email} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Bengali)</label>
                <input name="phone" value={form.phone} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone (English)</label>
                <input name="phoneEnglish" value={form.phoneEnglish} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address (Bengali)</label>
                <input name="address" value={form.address} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address (English)</label>
                <input name="addressEnglish" value={form.addressEnglish} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-3">Social Media Links</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { key: 'facebook', label: 'Facebook URL' },
                { key: 'twitter', label: 'Twitter URL' },
                { key: 'instagram', label: 'Instagram URL' },
                { key: 'linkedin', label: 'LinkedIn URL' },
                { key: 'youtube', label: 'YouTube URL' },
                { key: 'whatsapp', label: 'WhatsApp URL' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input name={key} value={form[key]} onChange={handleChange} placeholder={`https://${key}.com/...`} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
                </div>
              ))}
            </div>
          </div>

          {/* Footer Section */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-3">Footer</h2>
            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Copyright Text</label>
                <input name="copyright" value={form.copyright} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Footer Tagline (e.g. "Powered by...")</label>
                <input name="footerTagline" value={form.footerTagline} onChange={handleChange} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition font-medium disabled:opacity-50"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
