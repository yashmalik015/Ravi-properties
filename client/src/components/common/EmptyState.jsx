import { Building2 } from 'lucide-react';

export const EmptyState = ({ icon: Icon = Building2, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-line bg-white px-6 py-14 text-center">
    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-800">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="font-display text-xl font-semibold text-brand-900">{title}</h3>
    {description && <p className="mt-2 max-w-md text-sm text-stone-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
