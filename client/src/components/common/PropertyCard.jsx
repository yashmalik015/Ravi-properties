import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, BedDouble, Bath, Maximize2, ShieldCheck, ArrowUpRight, Building2 } from 'lucide-react';
import { formatCurrency, getPrimaryImage } from '../../utils/format';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const PropertyCard = ({ property, view = 'grid' }) => {
  const { wishlistIds, toggleWishlist } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const isSaved = wishlistIds.includes(property._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await toggleWishlist(property._id);
      if (res?.requiresAuth) {
        toast.info('Please sign in to save properties to your wishlist.');
        navigate('/login');
        return;
      }
      toast.success(res.saved ? 'Saved to your wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(err.userMessage || 'Could not update wishlist');
    }
  };

  const priceText = formatCurrency(property.price, property.listingType);
  const imgUrl = getPrimaryImage(property);

  if (view === 'list') {
    return (
      <Link
        to={`/properties/${property.slug}`}
        className="group card flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft sm:flex-row"
      >
        <div className="relative h-56 w-full shrink-0 overflow-hidden bg-stone-100 sm:h-auto sm:w-72">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={property.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-brand-50 text-brand-700">
              <Building2 className="h-10 w-10 opacity-40" />
              <span className="mt-2 text-xs font-medium text-stone-muted">No photo uploaded</span>
            </div>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-brand-900/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
              {property.listingType === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            {property.verificationStatus === 'verified' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified
              </span>
            )}
          </div>
          <button
            onClick={handleWishlist}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-ink backdrop-blur-sm transition hover:bg-white"
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                  {property.propertyCategory}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-brand-900 transition group-hover:text-brand-700">
                  {property.title}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <p className="tabular-nums text-xl font-bold text-brand-900">{priceText}</p>
                {property.listingType === 'rent' && (
                  <p className="text-xs text-stone-muted">/ {property.rentFrequency || 'month'}</p>
                )}
              </div>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-muted">
              <MapPin className="h-4 w-4 shrink-0 text-gold-600" />
              {property.locality}, {property.city}, {property.state}
            </p>
            <p className="mt-3 line-clamp-2 text-sm text-stone-muted">{property.description}</p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-line pt-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-stone-ink">
              {property.bedrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="h-4 w-4 text-brand-700" /> {property.bedrooms} Beds
                </span>
              )}
              {property.bathrooms > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Bath className="h-4 w-4 text-brand-700" /> {property.bathrooms} Baths
                </span>
              )}
              {property.area > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="h-4 w-4 text-brand-700" /> {property.area.toLocaleString('en-IN')} {property.areaUnit}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-900 group-hover:underline">
              View Details <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/properties/${property.slug}`}
      className="group card flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={property.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-brand-50 text-brand-700">
            <Building2 className="h-10 w-10 opacity-40" />
            <span className="mt-2 text-xs font-medium text-stone-muted">No photo uploaded</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-brand-900/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {property.listingType === 'rent' ? 'Rent' : 'Sale'}
          </span>
          {property.featured && (
            <span className="rounded-full bg-gold-500 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand-950">
              Featured
            </span>
          )}
        </div>
        <button
          onClick={handleWishlist}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-ink shadow-sm backdrop-blur-sm transition hover:bg-white"
          aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
        {property.verificationStatus === 'verified' && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="tabular-nums text-lg font-bold text-brand-900">
            {priceText}
            {property.listingType === 'rent' && (
              <span className="ml-1 text-xs font-medium text-stone-muted">/mo</span>
            )}
          </p>
          <span className="truncate text-[11px] font-semibold uppercase tracking-wide text-gold-700">
            {property.propertyCategory}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-display text-lg font-semibold text-stone-ink transition group-hover:text-brand-800">
          {property.title}
        </h3>

        <p className="mt-1 flex items-center gap-1 text-xs text-stone-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-600" />
          <span className="truncate">
            {property.locality}, {property.city}
          </span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-stone-line pt-3.5 mt-4 text-xs font-medium text-stone-ink">
          {property.bedrooms > 0 && (
            <span className="inline-flex items-center gap-1">
              <BedDouble className="h-3.5 w-3.5 text-brand-700" /> {property.bedrooms} BHK
            </span>
          )}
          {property.bathrooms > 0 && (
            <span className="inline-flex items-center gap-1">
              <Bath className="h-3.5 w-3.5 text-brand-700" /> {property.bathrooms} Bath
            </span>
          )}
          {property.area > 0 && (
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="h-3.5 w-3.5 text-brand-700" /> {property.area.toLocaleString('en-IN')} {property.areaUnit}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
