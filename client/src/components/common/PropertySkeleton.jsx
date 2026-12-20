export const PropertySkeleton = () => (
  <div className="card overflow-hidden animate-pulse">
    <div className="aspect-[4/3] w-full bg-stone-200/80" />
    <div className="space-y-3 p-4">
      <div className="flex justify-between">
        <div className="h-5 w-24 rounded bg-stone-200" />
        <div className="h-4 w-16 rounded bg-stone-200" />
      </div>
      <div className="h-5 w-3/4 rounded bg-stone-200" />
      <div className="h-3.5 w-1/2 rounded bg-stone-200" />
      <div className="flex gap-3 border-t border-stone-line pt-3">
        <div className="h-3.5 w-14 rounded bg-stone-200" />
        <div className="h-3.5 w-14 rounded bg-stone-200" />
        <div className="h-3.5 w-20 rounded bg-stone-200" />
      </div>
    </div>
  </div>
);
