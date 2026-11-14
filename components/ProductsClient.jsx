'use client';

import { Suspense, useEffect, useState, useTransition } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { Filter, SlidersHorizontal, Tag, X, Search, ChevronLeft, ChevronRight, Sparkles, TrendingUp } from 'lucide-react';

function ProductsPageContent({ initialProducts, initialPagination, serverCategories, searchQuery = '', suggestions = [], suggestionSource = 'popular' }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const [categories] = useState(() => [
    { id: 'all', name: 'সব পণ্য' },
    ...(serverCategories || [])
      .filter((c) => !c.parent)
      .map((c) => ({ id: c.name, name: c.name })),
  ]);

  const [category, setCategory] = useState('all');
  const [subCategory, setSubCategory] = useState('');
  const [priceRange, setPriceRange] = useState([0, '']);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialPagination?.pages || 1);
  const [products, setProducts] = useState(initialProducts || []);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // The server component already queried Mongo for exactly this result set, so
  // mirror its props instead of re-fetching the same rows from the browser.
  useEffect(() => {
    setProducts(initialProducts || []);
    setTotalPages(initialPagination?.pages || 1);
  }, [initialProducts, initialPagination]);

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSubCategory(searchParams.get('subCategory') || '');
    const min = Number(searchParams.get('minPrice') || 0);
    const max = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : '';
    setPriceRange([min, max]);
    setCurrentPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  const loading = isPending;

  const handleCategoryChange = (newCategory) => {
    if (newCategory === category) return;
    const params = new URLSearchParams(searchParams.toString());
    if (newCategory === 'all') {
      params.delete('category');
    } else {
      params.set('category', newCategory);
    }
    params.delete('subCategory');
    params.delete('page');
    startTransition(() => {
      router.push(`/products?${params.toString()}`);
    });
    setShowMobileFilters(false);
  };

  const handleSubCategoryChange = (newSubCategory) => {
    if (newSubCategory === subCategory) return;
    const params = new URLSearchParams(searchParams.toString());
    if (!newSubCategory) {
      params.delete('subCategory');
    } else {
      if (!params.get('category')) return;
      params.set('subCategory', newSubCategory);
    }
    params.delete('page');
    startTransition(() => {
      router.push(`/products?${params.toString()}`);
    });
  };

  const handlePriceFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (priceRange[0] > 0) params.set('minPrice', priceRange[0]);
    else params.delete('minPrice');
    if (priceRange[1] !== '') params.set('maxPrice', priceRange[1]);
    else params.delete('maxPrice');
    params.delete('page');
    startTransition(() => {
      router.push(`/products?${params.toString()}`);
    });
    setShowMobileFilters(false);
  };

  const goToPage = (page) => {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    if (nextPage === currentPage) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', nextPage);
    startTransition(() => {
      router.push(`/products?${params.toString()}`);
    });
  };

  const clearAllFilters = () => {
    startTransition(() => {
      router.push('/products');
    });
    setShowMobileFilters(false);
  };

  const hasActiveFilters = category !== 'all' || !!subCategory || priceRange[0] > 0 || priceRange[1] !== '';

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
{hasActiveFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {category !== 'all' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700">
                {categories.find((c) => c.id === category)?.name || category}
                <button onClick={() => handleCategoryChange('all')} aria-label="ক্যাটাগরি ফিল্টার সরান">
                  <X size={14} />
                </button>
              </span>
            )}
            {subCategory && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700">
                {subCategory}
                <button onClick={() => handleSubCategoryChange('')} aria-label="সাব-ক্যাটাগরি ফিল্টার সরান">
                  <X size={14} />
                </button>
              </span>
            )}
            {(priceRange[0] > 0 || priceRange[1] !== '') && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-700">
                {`৳${priceRange[0]} - ${priceRange[1] ? `৳${priceRange[1]}` : '∞'}`}
                <button onClick={() => handlePriceFilter()} aria-label="মূল্য ফিল্টার সরান">
                  <X size={14} />
                </button>
              </span>
            )}
            <button
              onClick={clearAllFilters}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline"
            >
              সব ফিল্টার ক্লিয়ার করুন
            </button>
          </div>
        )}
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className={`${showMobileFilters ? 'fixed inset-0 z-50 lg:relative' : 'hidden lg:block'} lg:relative lg:w-80 lg:flex-shrink-0`}>
            {showMobileFilters && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm lg:hidden" onClick={() => setShowMobileFilters(false)} />
            )}
            <div className={`${showMobileFilters ? 'fixed right-0 top-0 h-full w-80 bg-white shadow-2xl overflow-y-auto z-50' : 'relative'} lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:w-full lg:shadow-none lg:bg-transparent transition-transform duration-300 ease-in-out`}>
              {showMobileFilters && (
                <div className="sticky top-0 z-10 bg-white border-b border-slate-200 p-5 flex justify-between items-center lg:hidden">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-50 rounded-xl">
                      <Filter size={20} className="text-orange-600" />
                    </div>
                    <h3 className="font-bold text-lg text-slate-900">ফিল্টার</h3>
                  </div>
                  <button onClick={() => setShowMobileFilters(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                    <X size={20} className="text-slate-600" />
                  </button>
                </div>
              )}
              <div className="p-5 lg:p-0 space-y-6">
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-5 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-50 rounded-xl">
                        <Tag size={18} className="text-orange-600" />
                      </div>
                      <h3 className="font-semibold text-slate-900">ক্যাটাগরি</h3>
                    </div>
                  </div>
                  <div className="p-3 space-y-1">
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => handleCategoryChange(cat.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 flex items-center justify-between group ${category === cat.id ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' : 'text-slate-700 hover:bg-slate-50'}`}
                      >
                        <span className="font-medium">{cat.name}</span>
                        {category === cat.id && <div className="w-2 h-2 bg-white rounded-full shadow-inner" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                  <div className="p-5 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-50 rounded-xl">
                        <SlidersHorizontal size={18} className="text-orange-600" />
                      </div>
                      <h3 className="font-semibold text-slate-900">মূল্য পরিসীমা</h3>
                    </div>
                  </div>
                  <div className="p-5 space-y-4">
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-slate-600">সর্বনিম্ন মূল্য</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">৳</span>
                        <input type="number" value={priceRange[0] === 0 ? '' : priceRange[0]} onChange={(e) => setPriceRange([e.target.value === '' ? 0 : Number(e.target.value), priceRange[1]])} className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none transition-all focus:ring-2 focus:ring-slate-900/20 focus:border-orange-500 bg-slate-50/50 focus:bg-white" placeholder="০" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-slate-600">সর্বোচ্চ মূল্য</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">৳</span>
                        <input type="number" value={priceRange[1]} onChange={(e) => setPriceRange([priceRange[0], e.target.value === '' ? '' : Number(e.target.value)])} className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none transition-all focus:ring-2 focus:ring-slate-900/20 focus:border-orange-500 bg-slate-50/50 focus:bg-white" placeholder="সর্বোচ্চ" />
                      </div>
                    </div>
                    <button onClick={handlePriceFilter} className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-all duration-300 shadow-lg shadow-slate-900/10 hover:shadow-slate-900/20 active:scale-[0.98]">
                      ফিল্টার প্রয়োগ করুন
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="lg:hidden mb-6">
              <button onClick={() => setShowMobileFilters(true)} className="w-full flex items-center justify-center gap-2 bg-white px-5 py-3.5 rounded-lg shadow-sm border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-all active:scale-[0.98]">
                <Filter size={18} className="text-orange-600" />
                ফিল্টার ও সার্চ
                {hasActiveFilters && <span className="w-2 h-2 bg-orange-600 rounded-full" />}
              </button>
            </div>

            {products.length > 0 ? (
              <>
                <div
                  className={`grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3 ${
                    loading ? 'pointer-events-none opacity-50 transition-opacity duration-200' : 'transition-opacity duration-200'
                  } mb-10`}
                >
                  {products.map((product, index) => (
                    <ProductCard key={product._id} product={product} priority={index < 3} />
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all bg-white shadow-sm">
                      <ChevronLeft size={18} className="text-slate-700" />
                    </button>
                    <div className="flex items-center gap-1 px-2">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1).map((page, index, array) => (
                        <span key={page}>
                          {index > 0 && array[index - 1] !== page - 1 && <span className="px-2 text-slate-400">...</span>}
                          <button onClick={() => goToPage(page)} className={`min-w-[40px] h-10 rounded-xl font-medium transition-all ${currentPage === page ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-600 hover:bg-slate-100'}`}>
                            {page}
                          </button>
                        </span>
                      ))}
                    </div>
                    <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all bg-white shadow-sm">
                      <ChevronRight size={18} className="text-slate-700" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <div className="text-center py-14 px-4 sm:px-6">
                  <Search size={48} className="mx-auto text-slate-300 mb-4" />
                  <h3 className="text-xl font-semibold text-slate-800 mb-2">
                    {searchQuery ? (
                      <>“{searchQuery}” এর জন্য কোনো পণ্য পাওয়া যায়নি</>
                    ) : (
                      'কোন পণ্য পাওয়া যায়নি'
                    )}
                  </h3>
                  <p className="text-slate-500 mb-6">
                    {searchQuery
                      ? 'অন্যভাবে খুঁজে দেখুন, অথবা নিচের প্রস্তাবিত পণ্যগুলো দেখে নিন'
                      : 'আপনার ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন'}
                  </p>
                  <button onClick={clearAllFilters} className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10">
                    {searchQuery ? 'সার্চ ও ফিল্টার ক্লিয়ার করুন' : 'সব ফিল্টার ক্লিয়ার করুন'}
                  </button>
                </div>

                {suggestions.length > 0 && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-4 sm:px-6 lg:px-8 py-10 text-left">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                      <div className="flex items-center gap-3">
                        <span className="p-2.5 bg-orange-100 rounded-xl shrink-0">
                          {suggestionSource === 'related' ? (
                            <Sparkles size={18} className="text-orange-600" />
                          ) : (
                            <TrendingUp size={18} className="text-orange-600" />
                          )}
                        </span>
                        <div>
                          <h4 className="text-lg font-bold text-slate-900">
                            {suggestionSource === 'related' ? 'সম্পর্কিত পণ্য' : 'জনপ্রিয় পণ্য'}
                          </h4>
                          <p className="text-sm text-slate-500">
                            {suggestionSource === 'related'
                              ? 'আপনার খোঁজের সাথে মিলে যাওয়া পণ্যগুলো দেখে নিন'
                              : 'সেরা বিক্রি ও ফিচার্ড পণ্যগুলো এখানে'}
                          </p>
                        </div>
                      </div>
                      <Link
                        href="/products"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700 transition-colors self-start sm:self-center"
                      >
                        সব পণ্য দেখুন
                        <ChevronRight size={16} />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-3 xl:grid-cols-4">
                      {suggestions.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsClient({ initialProducts, initialPagination, serverCategories, searchQuery = '', suggestions = [], suggestionSource = 'popular' }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50/50">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
                >
                  <div className="aspect-square w-full animate-shimmer bg-slate-100" />
                  <div className="space-y-2.5 p-4">
                    <div className="h-3.5 w-4/5 animate-shimmer rounded bg-slate-100" />
                    <div className="h-3.5 w-1/3 animate-shimmer rounded bg-slate-100" />
                    <div className="h-8 w-full animate-shimmer rounded-lg bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <ProductsPageContent
        initialProducts={initialProducts}
        initialPagination={initialPagination}
        serverCategories={serverCategories}
        searchQuery={searchQuery}
        suggestions={suggestions}
        suggestionSource={suggestionSource}
      />
    </Suspense>
  );
}
