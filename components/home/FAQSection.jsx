'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';

const faqs = [
  {
    question: 'ডেলিভারি কত দিনে পৌঁছায় এবং খরচ কত?',
    answer:
      'ঢাকা শহরে ৬০ টাকা ও ঢাকার বাইরে ১২০–২০০ টাকা এলাকাভেদে ডেলিভারি চার্জ প্রযোজ্য; ২০০০ টাকার বেশি অর্ডারে ফ্রি ডেলিভারি। সাধারণত ১–৭ কর্মদিবসের মধ্যে পণ্য পৌঁছে যায়।',
    link: { href: '/delivery-info', label: 'বিস্তারিত ডেলিভারি তথ্য' },
  },
  {
    question: 'ক্যাশ অন ডেলিভারি সুবিধা আছে?',
    answer:
      'হ্যাঁ, আমরা ক্যাশ অন ডেলিভারি (COD) সুবিধা দিই। পণ্য হাতে পেয়ে ডেলিভারি ম্যানকে টাকা পরিশোধ করতে পারবেন। এছাড়া অনলাইন পেমেন্টও চলে।',
  },
  {
    question: 'পেমেন্টের কী কী উপায় গ্রহণযোগ্য?',
    answer:
      'ক্যাশ অন ডেলিভারি এবং SSLCommerz এর মাধ্যমে অনলাইন পেমেন্ট — যেমন ভিসা/মাস্টারকার্ড, বিকাশ, নগদ, রকেটসহ সকল প্রধান মোবাইল ব্যাংকিং ও ইন্টারনেট ব্যাংকিং চলে।',
  },
  {
    question: 'রিটার্ন বা বিনিময় করতে হলে কী করতে হবে?',
    answer:
      'পণ্য নিয়ে অসন্তুষ্ট হলে আমাদের রিটার্ন নীতিমালা অনুযায়ী সহজে রিটার্ন বা বিনিময় করা যায়। শর্তাবলী জানতে রিটার্ন নীতি পাতাটি দেখুন।',
    link: { href: '/return-policy', label: 'রিটার্ন নীতি দেখুন' },
  },
  {
    question: 'অর্ডার কীভাবে ট্র্যাক করব?',
    answer:
      'অর্ডার সম্পন্ন হওয়ার পর আপনার অর্ডার আইডি বা ফোন নম্বর দিয়ে ট্র্যাক অর্ডার পাতায় অর্ডারের সর্বশেষ অবস্থা দেখতে পারবেন।',
    link: { href: '/track-order', label: 'অর্ডার ট্র্যাক করুন' },
  },
  {
    question: 'অ্যাকাউন্ট ছাড়া কি অর্ডার করা যায়?',
    answer:
      'অ্যাকাউন্ট ছাড়াও চেকআউট করা যায়। তবে ফ্রি অ্যাকাউন্ট খুললে অর্ডার ইতিহাস, উইশলিস্ট ও দ্রুত চেকআউটসহ আরও সুবিধা পাবেন।',
    link: { href: '/auth/register', label: 'অ্যাকাউন্ট খুলুন' },
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (index) => {
    setOpenIndex((prev) => (prev === index ? -1 : index));
  };

  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-2 lg:gap-12 lg:items-start">
          {/* Heading */}
          <div className="mb-10 lg:mb-0 lg:sticky lg:top-24">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-orange-700 bg-orange-50 border border-orange-100 rounded-full px-3.5 py-1.5 mb-3">
              <HelpCircle size={15} />
              সাধারণ জিজ্ঞাসা
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
              সাধারণ প্রশ্ন ও উত্তর
            </h2>
            <div className="w-12 h-1 bg-orange-600 mt-3.5 rounded-full" />
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              কেনাকাটা, ডেলিভারি, পেমেন্ট ও রিটার্ন সম্পর্কে প্রায়ই জানতে চাওয়া প্রশ্নের উত্তর এখানে দেওয়া হলো।
              আরও জানতে সম্পূর্ণ FAQ পাতা দেখুন।
            </p>
            <Link
              href="/faq"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700 transition-colors"
            >
              সব প্রশ্নের উত্তর দেখুন
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Accordion */}
          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={faq.question}
                  className={`rounded-xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? 'border-orange-200 shadow-[0_4px_20px_-8px_rgba(249,115,22,0.25)]'
                      : 'border-slate-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`mt-0.5 shrink-0 text-slate-400 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-orange-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
                      {faq.link && (
                        <Link
                          href={faq.link.href}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors"
                        >
                          {faq.link.label}
                          <ArrowRight size={13} />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
