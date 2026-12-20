import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ShieldCheck,
  Clock,
  Users,
  FileCheck2,
  ArrowRight,
  Building2,
  Home,
  Trees,
  Store,
  Briefcase,
  Star,
  PlusCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../contexts/SettingsContext';
import { PropertyCard } from '../../components/common/PropertyCard';
import { PropertySkeleton } from '../../components/common/PropertySkeleton';
import { EmptyState } from '../../components/common/EmptyState';
import { SEO } from '../../components/common/SEO';
import { PROPERTY_CATEGORIES } from '../../utils/format';

const CATEGORY_CARDS = [
  { name: 'Apartment/Flat', label: 'Apartments & Flats', icon: Building2, type: 'sale' },
  { name: 'Villa', label: 'Luxury Villas', icon: Home, type: 'sale' },
  { name: 'Independent House', label: 'Independent Houses', icon: Home, type: 'sale' },
  { name: 'Plot/Land', label: 'Plots & Land', icon: Trees, type: 'sale' },
  { name: 'Office Space', label: 'Office Spaces', icon: Briefcase, type: 'rent' },
  { name: 'Shop/Showroom', label: 'Shops & Showrooms', icon: Store, type: 'rent' },
];

export const HomePage = () => {
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [tab, setTab] = useState('sale');
  const [search, setSearch] = useState({ q: '', category: '', maxPrice: '', bedrooms: '' });
  const [data, setData] = useState({ featured: [], recent: [], forSale: [], forRent: [] });
  const [locations, setLocations] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [propRes, locRes, testRes] = await Promise.all([
          api.get('/properties/featured'),
          api.get('/cms/locations'),
          api.get('/cms/testimonials'),
        ]);
        setData(propRes.data.data || { featured: [], recent: [], forSale: [], forRent: [] });
        setLocations(locRes.data.data || []);
        setTestimonials(testRes.data.data || []);
      } catch {
        // Keep clean empty states on error
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.q.trim()) params.set('q', search.q.trim());
    if (search.category) params.set('category', search.category);
    if (search.maxPrice) params.set('maxPrice', search.maxPrice);
    if (search.bedrooms) params.set('bedrooms', search.bedrooms);
    navigate(`/${tab === 'rent' ? 'rent' : 'buy'}?${params.toString()}`);
  };

  const budgetOptions =
    tab === 'rent'
      ? [
          { value: '25000', label: 'Up to ₹25,000/mo' },
          { value: '50000', label: 'Up to ₹50,000/mo' },
          { value: '100000', label: 'Up to ₹1 Lakh/mo' },
          { value: '250000', label: 'Up to ₹2.5 Lakh/mo' },
        ]
      : [
          { value: '10000000', label: 'Up to ₹1 Cr' },
          { value: '25000000', label: 'Up to ₹2.5 Cr' },
          { value: '50000000', label: 'Up to ₹5 Cr' },
          { value: '100000000', label: 'Up to ₹10 Cr' },
        ];

  return (
    <>
      <SEO title={settings.seo?.metaTitle} description={settings.seo?.metaDescription} />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-brand-950">
        {settings.heroImageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url(${settings.heroImageUrl})` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-900 to-brand-950/90" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 lg:px-8 lg:pb-24 lg:pt-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-brand-900/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-400 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Real Estate Marketplace
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-6xl">
              {settings.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-200 sm:text-lg">
              {settings.heroSubtitle}
            </p>
          </div>

          {/* Search Panel */}
          <div className="mt-10 max-w-5xl rounded-2xl border border-white/15 bg-white p-2 shadow-elevated">
            <div className="flex gap-1 border-b border-stone-line px-2 pb-2 pt-1">
              {[
                { key: 'sale', label: 'Buy Property' },
                { key: 'rent', label: 'Rent Property' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setTab(t.key);
                    setSearch((s) => ({ ...s, maxPrice: '' }));
                  }}
                  className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                    tab === t.key
                      ? 'bg-brand-900 text-white'
                      : 'text-stone-muted hover:bg-stone-100 hover:text-stone-ink'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <label className="label-field">Location / Keyword</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600" />
                  <input
                    type="text"
                    value={search.q}
                    onChange={(e) => setSearch({ ...search, q: e.target.value })}
                    placeholder="City, locality, PIN code..."
                    className="input-field !pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="label-field">Property Type</label>
                <select
                  value={search.category}
                  onChange={(e) => setSearch({ ...search, category: e.target.value })}
                  className="input-field"
                >
                  <option value="">All Categories</option>
                  {PROPERTY_CATEGORIES.filter((c) => settings.enablePGCategory || c !== 'PG/Accommodation').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field">Budget</label>
                <select
                  value={search.maxPrice}
                  onChange={(e) => setSearch({ ...search, maxPrice: e.target.value })}
                  className="input-field"
                >
                  <option value="">Any Budget</option>
                  {budgetOptions.map((b) => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <button type="submit" className="btn-gold h-[42px] w-full">
                  <Search className="h-4 w-4" /> Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* PROPERTY CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Browse By Type</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Property Categories</h2>
          </div>
          <Link to="/buy" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:underline">
            Explore All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/${cat.type === 'rent' ? 'rent' : 'buy'}?category=${encodeURIComponent(cat.name)}`}
                className="group card flex flex-col items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-brand-700 hover:shadow-soft"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-800 transition group-hover:bg-brand-900 group-hover:text-gold-400">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-stone-ink">{cat.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="border-y border-stone-line bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Editor’s Selection</p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Featured Properties</h2>
            </div>
            <Link to="/buy?verified=true" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:underline">
              View Verified Listings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? [1, 2, 3].map((i) => <PropertySkeleton key={i} />)
              : data.featured.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
          {!loading && data.featured.length === 0 && (
            <EmptyState
              icon={Building2}
              title="No featured properties available"
              description="Featured listings will appear here once published and highlighted by the administrator."
              action={<Link to="/contact" className="btn-outline">Contact Ravi Properties</Link>}
            />
          )}
        </div>
      </section>

      {/* FOR SALE & FOR RENT */}
      <section className="mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Ownership Opportunities</p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Properties for Purchase</h2>
            </div>
            <Link to="/buy" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:underline">
              All Buy Listings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? [1, 2, 3, 4].map((i) => <PropertySkeleton key={i} />)
              : data.forSale.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
          {!loading && data.forSale.length === 0 && (
            <EmptyState
              icon={Home}
              title="No properties available yet"
              description="New verified sale listings will appear here as soon as they are published."
              action={<Link to="/register?role=owner" className="btn-primary">List Your Property</Link>}
            />
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Flexible Living & Workspaces</p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Properties for Rent</h2>
            </div>
            <Link to="/rent" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:underline">
              All Rental Listings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {loading
              ? [1, 2, 3, 4].map((i) => <PropertySkeleton key={i} />)
              : data.forRent.map((p) => <PropertyCard key={p._id} property={p} />)}
          </div>
          {!loading && data.forRent.length === 0 && (
            <EmptyState
              icon={Building2}
              title="No rental properties available yet"
              description="Rental homes, offices, and showrooms will appear here once published."
              action={<Link to="/contact" className="btn-outline">Request a Rental</Link>}
            />
          )}
        </div>
      </section>

      {/* POPULAR LOCATIONS */}
      {locations.length > 0 && (
        <section className="border-y border-stone-line bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Prime Markets</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Popular Locations</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {locations.map((loc) => (
                <Link
                  key={loc._id}
                  to={`/buy?city=${encodeURIComponent(loc.city)}`}
                  className="group relative h-56 overflow-hidden rounded-2xl bg-brand-950 shadow-card"
                >
                  {loc.imageUrl && (
                    <img
                      src={loc.imageUrl}
                      alt={loc.name}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/30 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-400">
                      {loc.city}, {loc.state}
                    </p>
                    <h3 className="mt-0.5 font-display text-2xl font-semibold">{loc.name}</h3>
                    <p className="mt-1 line-clamp-1 text-xs text-stone-200">{loc.description}</p>
                    {loc.propertyCount > 0 && (
                      <p className="mt-2 text-xs font-semibold text-gold-300">
                        {loc.propertyCount} active {loc.propertyCount === 1 ? 'listing' : 'listings'}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WHY CHOOSE US & HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">The Ravi Properties Standard</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Why Choose Ravi Properties?</h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: 'Admin-Verified Listings', text: 'Every submission is reviewed before publishing to ensure real photos and clear pricing.' },
                { icon: Users, title: 'Dedicated Local Advisors', text: 'Work with RERA-registered specialists across residential and commercial hubs.' },
                { icon: FileCheck2, title: 'Transparent Pricing', text: 'Upfront rent, maintenance, security deposit, and ownership details—zero guesswork.' },
                { icon: Clock, title: 'Effortless Site Visits', text: 'Request in-person tours online and track confirmation status directly in your dashboard.' },
              ].map((item) => (
                <div key={item.title} className="card p-5">
                  <item.icon className="h-6 w-6 text-gold-600" />
                  <h3 className="mt-3 font-display text-lg font-semibold text-brand-900">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-brand-900 p-8 text-white sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">Simple Process</p>
            <h2 className="mt-1 font-display text-3xl font-semibold">How It Works</h2>
            <div className="mt-8 space-y-6">
              {[
                { step: '01', title: 'Discover & Shortlist', desc: 'Filter by city, budget, category, furnishing, or amenities and save favorites to your wishlist.' },
                { step: '02', title: 'Inquire & Schedule a Visit', desc: 'Send a direct inquiry, connect on WhatsApp, or book a preferred date and time for a property tour.' },
                { step: '03', title: 'Guided Negotiation & Closure', desc: 'Our advisor coordinates paperwork, verification checks, and handover smoothly.' },
              ].map((s) => (
                <div key={s.step} className="flex gap-4">
                  <span className="font-display text-2xl font-bold text-gold-400">{s.step}</span>
                  <div>
                    <h3 className="text-base font-semibold text-white">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-300">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="border-t border-stone-line bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Client Voices</p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-brand-900">Trusted by Buyers, Tenants & Owners</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <div key={t._id} className="card flex flex-col justify-between p-6">
                  <div>
                    <div className="mb-3 flex gap-0.5 text-gold-500">
                      {Array.from({ length: t.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-gold-500" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-stone-ink">“{t.content}”</p>
                  </div>
                  <div className="mt-5 border-t border-stone-line pt-4">
                    <p className="text-sm font-semibold text-brand-900">{t.name}</p>
                    <p className="text-xs text-stone-muted">
                      {t.role}
                      {t.location ? ` • ${t.location}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA FOR OWNERS & AGENTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-gradient-to-r from-brand-900 to-brand-800 px-8 py-12 text-white shadow-elevated lg:flex-row lg:items-center lg:px-12">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">For Property Owners & Agents</p>
            <h2 className="mt-2 font-display text-3xl font-semibold">Have a property to sell or lease?</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-200">
              Publish your listing with photos, videos, and pricing. Track incoming leads and site visit requests from one dedicated dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/register?role=owner" className="btn-gold">
              <PlusCircle className="h-4 w-4" /> List as Owner
            </Link>
            <Link to="/register?role=agent" className="btn-outline !border-white/30 !bg-transparent !text-white hover:!bg-white/10">
              Join as Agent
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
