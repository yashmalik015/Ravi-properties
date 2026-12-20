const styles = {
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  submitted: 'bg-amber-50 text-amber-800 border-amber-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  'Follow-up': 'bg-amber-50 text-amber-800 border-amber-200',
  Rescheduled: 'bg-blue-50 text-blue-800 border-blue-200',
  New: 'bg-blue-50 text-blue-800 border-blue-200',
  Contacted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Interested: 'bg-teal-50 text-teal-800 border-teal-200',
  'Site Visit Scheduled': 'bg-purple-50 text-purple-800 border-purple-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
  Rejected: 'bg-red-50 text-red-800 border-red-200',
  Cancelled: 'bg-red-50 text-red-800 border-red-200',
  draft: 'bg-stone-100 text-stone-700 border-stone-200',
  archived: 'bg-stone-100 text-stone-600 border-stone-200',
  sold: 'bg-brand-900 text-white border-brand-900',
  rented: 'bg-brand-800 text-white border-brand-800',
  unverified: 'bg-stone-100 text-stone-600 border-stone-200',
};

export const StatusBadge = ({ status, label }) => {
  const cls = styles[status] || 'bg-stone-100 text-stone-700 border-stone-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide ${cls}`}
    >
      {label || status}
    </span>
  );
};
