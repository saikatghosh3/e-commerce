'use client';

export default function AdminPagination({ page, totalPages, onPageChange, lang = 'bn' }) {
  if (!totalPages || totalPages <= 1) return null;

  const labels =
    lang === 'en'
      ? { prev: 'Previous', next: 'Next', of: (p, t) => `Page ${p} / ${t}` }
      : { prev: 'আগের পৃষ্ঠা', next: 'পরের পৃষ্ঠা', of: (p, t) => `পৃষ্ঠা ${p} / ${t}` };

  return (
    <div className="border-t border-gray-100 px-4 py-3 flex justify-between items-center bg-gray-50/30">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white transition bg-white"
      >
        {labels.prev}
      </button>
      <span className="text-xs text-gray-500">{labels.of(page, totalPages)}</span>
      <button
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white transition bg-white"
      >
        {labels.next}
      </button>
    </div>
  );
}
