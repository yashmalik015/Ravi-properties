import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) return null;
  const nums = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i++) nums.push(i);

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-line bg-white text-stone-ink transition hover:border-brand-900 disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg border px-2 text-sm font-semibold transition ${
            n === page
              ? 'border-brand-900 bg-brand-900 text-white'
              : 'border-stone-line bg-white text-stone-ink hover:border-brand-900'
          }`}
        >
          {n}
        </button>
      ))}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= pages}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-line bg-white text-stone-ink transition hover:border-brand-900 disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};
