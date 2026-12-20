import { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({ open, onClose, title, subtitle, children, size = 'md' }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm">
      <div
        className={`relative max-h-[90vh] w-full ${widths[size] || widths.md} overflow-y-auto rounded-2xl border border-stone-line bg-white shadow-elevated`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-stone-line bg-white px-6 py-4">
          <div>
            <h3 className="font-display text-xl font-semibold text-brand-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-stone-muted">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-muted transition hover:bg-stone-100 hover:text-stone-ink"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};
