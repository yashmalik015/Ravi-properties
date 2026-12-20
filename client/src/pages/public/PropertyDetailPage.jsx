import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  ShieldCheck,
  Heart,
  Share2,
  Phone,
  MessageCircle,
  Calendar,
  BedDouble,
  Bath,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle2,
  ExternalLink,
  Car,
  Layers,
  Clock,
  FileText,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { PropertyCard } from '../../components/common/PropertyCard';
import { Modal } from '../../components/common/Modal';
import { SEO } from '../../components/common/SEO';
import { formatCurrency, formatDate, getWhatsAppUrl } from '../../utils/format';

export const PropertyDetailPage = () => {
  const { slug } = useParams();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const { settings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: 'I am interested in this property. Please share more details and availability.',
  });
  const [submittingInq, setSubmittingInq] = useState(false);

  const [visitOpen, setVisitOpen] = useState(false);
  const [visitForm, setVisitForm] = useState({
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    preferredDate: '',
    preferredTime: '11:00 AM',
    notes: '',
  });
  const [submittingVisit, setSubmittingVisit] = useState(false);

  useEffect(() => {
    if (user) {
      setInquiryForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email, phone: f.phone || user.phone }));
      setVisitForm((f) => ({ ...f, visitorName: f.visitorName || user.name, visitorEmail: f.visitorEmail || user.email, visitorPhone: f.visitorPhone || user.phone }));
    }
  }, [user]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    setError('');
    setActiveIdx(0);
    api
      .get(`/properties/${slug}`)
      .then((res) => {
        setProperty(res.data.data.property);
        setSimilar(res.data.data.similar || []);
      })
      .catch((err) => setError(err.userMessage || 'Property not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-stone-200" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-brand-900">Property Unavailable</h1>
        <p className="mt-2 text-sm text-stone-muted">{error || 'This listing may have been removed or unpublished.'}</p>
        <Link to="/buy" className="btn-primary mt-6">Browse Properties</Link>
      </div>
    );
  }

  const images = property.images?.length ? property.images : [];
  const isSaved = wishlistIds.includes(property._id);
  const contactPerson = property.assignedAgent || property.owner || {};
  const waNumber = contactPerson.phone || settings.contact?.whatsapp;
  const isRent = property.listingType === 'rent';

  const handleWishlist = async () => {
    try {
      const res = await toggleWishlist(property._id);
      if (res?.requiresAuth) {
        toast.info('Please sign in to save properties.');
        navigate('/login');
        return;
      }
      toast.success(res.saved ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: property.title, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success('Property link copied to clipboard');
  };

  const submitInquiry = async (e) => {
    e.preventDefault();
    setSubmittingInq(true);
    try {
      await api.post('/inquiries', { propertyId: property._id, ...inquiryForm });
      toast.success('Inquiry sent! Our advisor will contact you shortly.');
      setInquiryForm((f) => ({ ...f, message: '' }));
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setSubmittingInq(false);
    }
  };

  const submitVisit = async (e) => {
    e.preventDefault();
    setSubmittingVisit(true);
    try {
      await api.post('/site-visits', { propertyId: property._id, ...visitForm });
      toast.success('Site visit requested! Confirmation will appear in your dashboard.');
      setVisitOpen(false);
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setSubmittingVisit(false);
    }
  };

  const specs = [
    property.propertyCategory && { label: 'Category', value: property.propertyCategory },
    property.propertyType && { label: 'Property Type', value: property.propertyType },
    property.area > 0 && { label: 'Built-up Area', value: `${property.area.toLocaleString('en-IN')} ${property.areaUnit}` },
    property.bedrooms > 0 && { label: 'Bedrooms', value: `${property.bedrooms} BHK` },
    property.bathrooms > 0 && { label: 'Bathrooms', value: property.bathrooms },
    property.balconies > 0 && { label: 'Balconies', value: property.balconies },
    property.furnishingStatus && { label: 'Furnishing', value: property.furnishingStatus },
    property.parking && { label: 'Parking', value: property.parking },
    property.floorNumber !== undefined && property.floorNumber !== null && {
      label: 'Floor',
      value: property.totalFloors ? `${property.floorNumber} of ${property.totalFloors}` : String(property.floorNumber),
    },
    property.constructionStatus && { label: 'Status', value: property.constructionStatus },
    property.propertyAge && { label: 'Property Age', value: property.propertyAge },
    property.reraNumber && { label: 'RERA ID', value: property.reraNumber },
    property.availableFrom && { label: 'Available From', value: formatDate(property.availableFrom) },
    property.preferredTenants && { label: 'Preferred Tenants', value: property.preferredTenants },
    property.minLeaseDuration && { label: 'Min. Lease', value: property.minLeaseDuration },
    property.petPolicy && { label: 'Pet Policy', value: property.petPolicy },
  ].filter(Boolean);

  return (
    <>
      <SEO title={`${property.title} — Ravi Properties`} description={property.description?.slice(0, 155)} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-muted">
          <div className="flex items-center gap-2">
            <Link to="/" className="hover:text-brand-900">Home</Link>
            <span>/</span>
            <Link to={isRent ? '/rent' : '/buy'} className="hover:text-brand-900">{isRent ? 'Rent' : 'Buy'}</Link>
            <span>/</span>
            <span className="truncate font-medium text-stone-ink">{property.locality}, {property.city}</span>
          </div>
          {property.propertyCode && (
            <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-700">
              ID: {property.propertyCode}
            </span>
          )}
        </div>

        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-900 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-white">
                {isRent ? 'For Rent' : 'For Sale'}
              </span>
              {property.verificationStatus === 'verified' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" /> Verified Listing
                </span>
              )}
              {property.featured && (
                <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">Featured</span>
              )}
            </div>
            <h1 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl">{property.title}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-stone-muted">
              <MapPin className="h-4 w-4 text-gold-600" />
              {[property.address, property.locality, property.city, property.state, property.pinCode].filter(Boolean).join(', ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="lg:text-right">
              <p className="tabular-nums text-3xl font-bold text-brand-900">
                {formatCurrency(property.price, property.listingType)}
                {isRent && <span className="ml-1 text-sm font-medium text-stone-muted">/ {property.rentFrequency || 'month'}</span>}
              </p>
              {isRent && (property.securityDeposit || property.maintenanceCharges) && (
                <p className="mt-0.5 text-xs text-stone-muted">
                  {property.securityDeposit ? `Deposit: ${formatCurrency(property.securityDeposit, 'rent')}` : ''}
                  {property.securityDeposit && property.maintenanceCharges ? ' • ' : ''}
                  {property.maintenanceCharges ? `Maintenance: ${formatCurrency(property.maintenanceCharges, 'rent')}/mo` : ''}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={handleWishlist} className="btn-outline !p-2.5" title="Save to wishlist">
                <Heart className={`h-4 w-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
              <button onClick={handleShare} className="btn-outline !p-2.5" title="Share property">
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* GALLERY */}
        {images.length > 0 ? (
          <div className="grid gap-3 lg:grid-cols-4">
            <div
              onClick={() => setLightboxOpen(true)}
              className="relative aspect-[16/10] cursor-pointer overflow-hidden rounded-2xl bg-stone-100 lg:col-span-3"
            >
              <img
                src={images[activeIdx]?.url}
                alt={images[activeIdx]?.caption || property.title}
                className="h-full w-full object-cover transition hover:scale-[1.02]"
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIdx((i) => (i - 1 + images.length) % images.length);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-900 shadow hover:bg-white"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIdx((i) => (i + 1) % images.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-brand-900 shadow hover:bg-white"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <span className="absolute bottom-3 right-3 rounded-full bg-brand-950/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                {activeIdx + 1} / {images.length} • Click to expand
              </span>
            </div>

            <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-y-auto">
              {images.slice(0, 4).map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIdx(idx)}
                  className={`relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-xl border-2 transition lg:w-full ${
                    idx === activeIdx ? 'border-brand-900' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex aspect-[21/7] items-center justify-center rounded-2xl border border-dashed border-stone-line bg-brand-50 text-sm font-medium text-stone-muted">
            No photographs have been uploaded for this property yet.
          </div>
        )}

        {/* MAIN CONTENT + SIDEBAR */}
        <div className="mt-10 grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {/* Quick Highlight Bar */}
            <div className="card grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
              {property.bedrooms > 0 && (
                <div className="flex items-center gap-3">
                  <BedDouble className="h-5 w-5 text-gold-600" />
                  <div>
                    <p className="text-xs text-stone-muted">Bedrooms</p>
                    <p className="text-sm font-bold text-brand-900">{property.bedrooms} BHK</p>
                  </div>
                </div>
              )}
              {property.bathrooms > 0 && (
                <div className="flex items-center gap-3">
                  <Bath className="h-5 w-5 text-gold-600" />
                  <div>
                    <p className="text-xs text-stone-muted">Bathrooms</p>
                    <p className="text-sm font-bold text-brand-900">{property.bathrooms}</p>
                  </div>
                </div>
              )}
              {property.area > 0 && (
                <div className="flex items-center gap-3">
                  <Maximize2 className="h-5 w-5 text-gold-600" />
                  <div>
                    <p className="text-xs text-stone-muted">Area</p>
                    <p className="text-sm font-bold text-brand-900">{property.area.toLocaleString('en-IN')} {property.areaUnit}</p>
                  </div>
                </div>
              )}
              {property.parking && (
                <div className="flex items-center gap-3">
                  <Car className="h-5 w-5 text-gold-600" />
                  <div>
                    <p className="text-xs text-stone-muted">Parking</p>
                    <p className="text-sm font-bold text-brand-900">{property.parking}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="font-display text-2xl font-semibold text-brand-900">About this Property</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-stone-ink">{property.description}</p>
            </div>

            {/* Specifications */}
            {specs.length > 0 && (
              <div className="card p-6">
                <h2 className="font-display text-2xl font-semibold text-brand-900">Property Specifications</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {specs.map((s) => (
                    <div key={s.label} className="rounded-lg border border-stone-line bg-ivory px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-muted">{s.label}</p>
                      <p className="mt-0.5 text-sm font-semibold text-brand-900">{s.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Amenities */}
            {property.amenities?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-display text-2xl font-semibold text-brand-900">Amenities & Features</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {property.amenities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-stone-ink">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" /> {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Videos */}
            {property.videos?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-display text-2xl font-semibold text-brand-900">Property Video Tour</h2>
                <div className="mt-4 space-y-4">
                  {property.videos.map((v, i) => (
                    <video key={i} src={v.url} controls className="w-full rounded-xl bg-black" />
                  ))}
                </div>
              </div>
            )}

            {/* Location */}
            {property.geoCoordinates?.lat && property.geoCoordinates?.lng && (
              <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-brand-900">Location & Directions</h2>
                  <p className="mt-1 text-sm text-stone-muted">
                    Coordinates: {property.geoCoordinates.lat.toFixed(5)}, {property.geoCoordinates.lng.toFixed(5)}
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${property.geoCoordinates.lat},${property.geoCoordinates.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline"
                >
                  Open in Google Maps <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>

          {/* RIGHT CONTACT & INQUIRY SIDEBAR */}
          <div className="space-y-5">
            <div className="card sticky top-24 space-y-5 p-6">
              {/* Advisor / Owner */}
              <div className="flex items-center gap-3 border-b border-stone-line pb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-900 text-lg font-bold text-gold-400">
                  {contactPerson.name?.[0]?.toUpperCase() || 'R'}
                </div>
                <div>
                  <p className="text-sm font-bold text-brand-900">{contactPerson.name || 'Ravi Properties Advisor'}</p>
                  <p className="text-xs capitalize text-stone-muted">
                    {property.assignedAgent ? 'Assigned Advisor' : contactPerson.role || 'Verified Contact'}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <a href={`tel:${contactPerson.phone || settings.contact?.phone}`} className="btn-primary !px-3 !text-xs">
                  <Phone className="h-4 w-4" /> Call Now
                </a>
                <a
                  href={getWhatsAppUrl(
                    waNumber,
                    `Hello, I am interested in "${property.title}" (ID: ${property.propertyCode || ''}) listed at ${formatCurrency(property.price, property.listingType)}.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
              </div>

              <button onClick={() => setVisitOpen(true)} className="btn-gold w-full">
                <Calendar className="h-4 w-4" /> Request Site Visit
              </button>

              {/* Inquiry Form */}
              <form onSubmit={submitInquiry} className="space-y-3 border-t border-stone-line pt-4">
                <h3 className="text-sm font-bold text-brand-900">Send Direct Inquiry</h3>
                <input
                  required
                  type="text"
                  placeholder="Your full name"
                  value={inquiryForm.name}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                  className="input-field"
                />
                <input
                  required
                  type="email"
                  placeholder="Email address"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  className="input-field"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone number"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="input-field"
                />
                <textarea
                  required
                  rows={3}
                  placeholder="Your message..."
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  className="input-field"
                />
                <button disabled={submittingInq} type="submit" className="btn-primary w-full">
                  {submittingInq ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* SIMILAR PROPERTIES */}
        {similar.length > 0 && (
          <section className="mt-16 border-t border-stone-line pt-12">
            <h2 className="font-display text-2xl font-bold text-brand-900">Similar Properties</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((p) => <PropertyCard key={p._id} property={p} />)}
            </div>
          </section>
        )}
      </div>

      {/* LIGHTBOX */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close lightbox"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={images[activeIdx]?.url}
            alt={images[activeIdx]?.caption || property.title}
            className="max-h-[85vh] max-w-full rounded-lg object-contain"
          />
          {images.length > 1 && (
            <>
              <button
                onClick={() => setActiveIdx((i) => (i - 1 + images.length) % images.length)}
                className="absolute left-5 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={() => setActiveIdx((i) => (i + 1) % images.length)}
                className="absolute right-5 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}

      {/* SITE VISIT MODAL */}
      <Modal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        title="Schedule a Site Visit"
        subtitle={property.title}
      >
        <form onSubmit={submitVisit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Full Name</label>
              <input
                required
                value={visitForm.visitorName}
                onChange={(e) => setVisitForm({ ...visitForm, visitorName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Phone Number</label>
              <input
                required
                type="tel"
                value={visitForm.visitorPhone}
                onChange={(e) => setVisitForm({ ...visitForm, visitorPhone: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-field">Email Address</label>
            <input
              required
              type="email"
              value={visitForm.visitorEmail}
              onChange={(e) => setVisitForm({ ...visitForm, visitorEmail: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-field">Preferred Date</label>
              <input
                required
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={visitForm.preferredDate}
                onChange={(e) => setVisitForm({ ...visitForm, preferredDate: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Preferred Time</label>
              <select
                value={visitForm.preferredTime}
                onChange={(e) => setVisitForm({ ...visitForm, preferredTime: e.target.value })}
                className="input-field"
              >
                {['10:00 AM', '11:00 AM', '12:30 PM', '2:30 PM', '4:00 PM', '5:30 PM'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label-field">Notes (Optional)</label>
            <textarea
              rows={2}
              value={visitForm.notes}
              onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
              placeholder="Any preferences or questions for the advisor..."
              className="input-field"
            />
          </div>
          <button disabled={submittingVisit} type="submit" className="btn-primary w-full">
            {submittingVisit ? 'Submitting...' : 'Confirm Visit Request'}
          </button>
        </form>
      </Modal>
    </>
  );
};
