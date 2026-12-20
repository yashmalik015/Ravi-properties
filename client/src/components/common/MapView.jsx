import { MapPin, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency, getPrimaryImage } from '../../utils/format';

export const MapView = ({ properties = [] }) => {
  const withCoords = properties.filter(
    (p) => p.geoCoordinates && typeof p.geoCoordinates.lat === 'number' && typeof p.geoCoordinates.lng === 'number'
  );

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-line bg-brand-50 px-5 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-brand-900">
          <MapPin className="h-4 w-4 text-gold-600" />
          Location Overview ({withCoords.length} properties with verified coordinates)
        </div>
        <span className="text-xs text-stone-muted">
          Configure VITE_MAPBOX_TOKEN or VITE_GOOGLE_MAPS_API_KEY to enable interactive tile maps.
        </span>
      </div>

      {withCoords.length === 0 ? (
        <div className="p-10 text-center text-sm text-stone-muted">
          None of the filtered listings have map coordinates entered yet.
        </div>
      ) : (
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {withCoords.map((p) => {
            const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${p.geoCoordinates.lat},${p.geoCoordinates.lng}`;
            return (
              <div
                key={p._id}
                className="flex flex-col overflow-hidden rounded-xl border border-stone-line bg-white transition hover:shadow-soft"
              >
                <div className="relative h-32 w-full bg-stone-100">
                  <img
                    src={getPrimaryImage(p)}
                    alt={p.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-2 left-2 rounded-full bg-brand-900/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                    {p.geoCoordinates.lat.toFixed(4)}, {p.geoCoordinates.lng.toFixed(4)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <p className="tabular-nums text-sm font-bold text-brand-900">
                    {formatCurrency(p.price, p.listingType)}
                    {p.listingType === 'rent' ? '/mo' : ''}
                  </p>
                  <Link
                    to={`/properties/${p.slug}`}
                    className="mt-1 line-clamp-1 text-sm font-semibold text-stone-ink hover:text-brand-800"
                  >
                    {p.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-stone-muted">
                    {p.locality}, {p.city}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-stone-line pt-2.5 text-xs font-semibold">
                    <Link to={`/properties/${p.slug}`} className="text-brand-900 hover:underline">
                      View Details
                    </Link>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-gold-700 hover:underline"
                    >
                      Directions <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
