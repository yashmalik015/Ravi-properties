import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, LayoutGrid, List, Map as MapIcon, X, Search } from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../contexts/SettingsContext';
import { PropertyCard } from '../../components/common/PropertyCard';
import { PropertySkeleton } from '../../components/common/PropertySkeleton';
import { Pagination } from '../../components/common/Pagination';
import { EmptyState } from '../../components/common/EmptyState';
import { MapView } from '../../components/common/MapView';
import { SEO } from '../../components/common/SEO';
import { PROPERTY_CATEGORIES, FURNISHING_OPTIONS, CONSTRUCTION_OPTIONS } from '../../utils/format';

export const PropertiesPage = ({ listingType }) => {
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1, limit: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    furnishing: searchParams.get('furnishing') || '',
    constructionStatus: searchParams.get('constructionStatus') || '',
    minArea: searchParams.get('minArea') || '',
    verified: searchParams.get('verified') === 'true',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const fetchProperties = useCallback(async (f) => {
    setLoading(true);
    setError('');
    try {
      const params = { listingType, page: f.page, limit: 12, sort: f.sort };
      if (f.q) params.q = f.q;
      if (f.city) params.city = f.city;
      if (f.category) params.category = f.category;
      if (f.minPrice) params.minPrice = f.minPrice;
      if (f.maxPrice) params.maxPrice = f.maxPrice;
      if (f.bedrooms) params.bedrooms = f.bedrooms;
      if (f.bathrooms) params.bathrooms = f.bathrooms;
      if (f.furnishing) params.furnishing = f.furnishing;
      if (f.constructionStatus) params.constructionStatus = f.constructionStatus;
      if (f.minArea) params.minArea = f.minArea;
      if (f.verified) params.verified = 'true';

      const res = await api.get('/properties', { params });
      setItems(res.data.data || []);
      setMeta(res.data.meta || { total: 0, page: 1, pages: 1, limit: 12 });
    } catch (err) {
      setError(err.userMessage || 'Unable to load properties right now.');
    } finally {
      setLoading(false);
    }
  }, [listingType]);

  useEffect(() => {
    const urlFilters = {
      q: searchParams.get('q') || '',
      city: searchParams.get('city') || '',
      category: searchParams.get('category') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      bedrooms: searchParams.get('bedrooms') || '',
      bathrooms: searchParams.get('bathrooms') || '',
      furnishing: searchParams.get('furnishing') || '',
      constructionStatus: searchParams.get('constructionStatus') || '',
      minArea: searchParams.get('minArea') || '',
      verified: searchParams.get('verified') === 'true',
      sort: searchParams.get('sort') || 'newest',
      page: Number(searchParams.get('page')) || 1,
    };
    setFilters(urlFilters);
    fetchProperties(urlFilters);
  }, [searchParams, fetchProperties]);

  const applyFilters = (next) => {
    const merged = { ...filters, ...next, page: next.page !== undefined ? next.page : 1 };
    const params = new URLSearchParams();
    Object.entries(merged).forEach(([k, v]) => {
      if (v !== '' && v !== false && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'newest')) {
        params.set(k, String(v));
      }
    });
    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const isRent = listingType === 'rent';
  const availableCategories = PROPERTY_CATEGORIES.filter(
    (c) => settings.enablePGCategory || c !== 'PG/Accommodation'
  );

  return (
    <>
      <SEO
        title={`${isRent ? 'Rental Properties' : 'Buy Properties'} — Ravi Properties`}
        description={`Browse verified ${isRent ? 'rental homes, offices, and showrooms' : 'apartments, villas, independent houses, and plots'} on Ravi Properties.`}
      />

      <div className="border-b border-stone-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">
            {isRent ? 'Rental Marketplace' : 'Buy Marketplace'}
          </p>
          <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl">
                {isRent ? 'Properties for Rent' : 'Properties for Sale'}
              </h1>
              <p className="mt-1 text-sm text-stone-muted">
                {loading ? 'Loading listings…' : `${meta.total} verified ${meta.total === 1 ? 'property' : 'properties'} available`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters((s) => !s)}
                className="btn-outline !py-2 !px-3 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </button>
              <select
                value={filters.sort}
                onChange={(e) => applyFilters({ sort: e.target.value })}
                className="input-field !w-auto !py-2"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Area: Largest First</option>
              </select>
              <div className="hidden items-center rounded-lg border border-stone-line bg-ivory p-0.5 sm:flex">
                {[
                  { key: 'grid', icon: LayoutGrid, title: 'Grid view' },
                  { key: 'list', icon: List, title: 'List view' },
                  { key: 'map', icon: MapIcon, title: 'Map overview' },
                ].map((v) => (
                  <button
                    key={v.key}
                    onClick={() => setView(v.key)}
                    title={v.title}
                    className={`rounded-md p-1.5 transition ${
                      view === v.key ? 'bg-white text-brand-900 shadow-sm' : 'text-stone-muted hover:text-stone-ink'
                    }`}
                  >
                    <v.icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* FILTER SIDEBAR */}
          <aside className={`${showFilters ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-72`}>
            <div className="card sticky top-24 space-y-5 p-5">
              <div className="flex items-center justify-between border-b border-stone-line pb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-brand-900">Filters</h2>
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700 hover:underline"
                >
                  <X className="h-3.5 w-3.5" /> Reset
                </button>
              </div>

              <div>
                <label className="label-field">Search Location / Keyword</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
                  <input
                    type="text"
                    value={filters.q}
                    onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                    onKeyDown={(e) => e.key === 'Enter' && applyFilters({ q: filters.q })}
                    placeholder="Locality, city, PIN..."
                    className="input-field !pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">City</label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  placeholder="e.g. Gurugram, New Delhi"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-field">Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => applyFilters({ category: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Categories</option>
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="label-field">{isRent ? 'Min Rent' : 'Min Price'}</label>
                  <input
                    type="number"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    placeholder="₹ Min"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{isRent ? 'Max Rent' : 'Max Price'}</label>
                  <input
                    type="number"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    placeholder="₹ Max"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="label-field">Bedrooms</label>
                  <select
                    value={filters.bedrooms}
                    onChange={(e) => applyFilters({ bedrooms: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Any</option>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4+ BHK</option>
                  </select>
                </div>
                <div>
                  <label className="label-field">Bathrooms</label>
                  <select
                    value={filters.bathrooms}
                    onChange={(e) => applyFilters({ bathrooms: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label-field">Furnishing</label>
                <select
                  value={filters.furnishing}
                  onChange={(e) => applyFilters({ furnishing: e.target.value })}
                  className="input-field"
                >
                  <option value="">Any</option>
                  {FURNISHING_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              {!isRent && (
                <div>
                  <label className="label-field">Construction Status</label>
                  <select
                    value={filters.constructionStatus}
                    onChange={(e) => applyFilters({ constructionStatus: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Any</option>
                    {CONSTRUCTION_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="label-field">Min Area (sq.ft / unit)</label>
                <input
                  type="number"
                  value={filters.minArea}
                  onChange={(e) => setFilters({ ...filters, minArea: e.target.value })}
                  placeholder="e.g. 1200"
                  className="input-field"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-stone-ink">
                <input
                  type="checkbox"
                  checked={filters.verified}
                  onChange={(e) => applyFilters({ verified: e.target.checked })}
                  className="h-4 w-4 rounded border-stone-line text-brand-900 focus:ring-brand-700"
                />
                Verified properties only
              </label>

              <button
                type="button"
                onClick={() => {
                  applyFilters(filters);
                  setShowFilters(false);
                }}
                className="btn-primary w-full"
              >
                Apply Filters
              </button>
            </div>
          </aside>

          {/* RESULTS */}
          <div className="min-w-0 flex-1">
            {error && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => <PropertySkeleton key={i} />)}
              </div>
            ) : items.length === 0 ? (
              <EmptyState
                title="No matching properties found"
                description="Try broadening your budget, removing a filter, or searching another locality."
                action={
                  <button onClick={resetFilters} className="btn-primary">
                    Clear All Filters
                  </button>
                }
              />
            ) : view === 'map' ? (
              <MapView properties={items} />
            ) : view === 'list' ? (
              <div className="space-y-5">
                {items.map((p) => <PropertyCard key={p._id} property={p} view="list" />)}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((p) => <PropertyCard key={p._id} property={p} />)}
              </div>
            )}

            <Pagination
              page={meta.page}
              pages={meta.pages}
              onChange={(p) => applyFilters({ page: p })}
            />
          </div>
        </div>
      </div>
    </>
  );
};
