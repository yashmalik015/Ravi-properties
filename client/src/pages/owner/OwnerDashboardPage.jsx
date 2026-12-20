import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  MessageSquare,
  Calendar,
  Upload,
  Trash2,
  Edit3,
  Eye,
  X,
} from 'lucide-react';
import { api, uploadFiles } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { SEO } from '../../components/common/SEO';
import {
  PROPERTY_CATEGORIES,
  FURNISHING_OPTIONS,
  CONSTRUCTION_OPTIONS,
  COMMON_AMENITIES,
  INQUIRY_STATUSES,
  VISIT_STATUSES,
  formatCurrency,
  formatDate,
  getPrimaryImage,
} from '../../utils/format';

const emptyProperty = {
  title: '',
  description: '',
  listingType: 'sale',
  propertyCategory: 'Apartment/Flat',
  propertyType: '',
  price: '',
  securityDeposit: '',
  maintenanceCharges: '',
  area: '',
  areaUnit: 'sq.ft',
  bedrooms: '',
  bathrooms: '',
  balconies: '',
  furnishingStatus: '',
  floorNumber: '',
  totalFloors: '',
  parking: '',
  constructionStatus: 'Ready to Move',
  propertyAge: '',
  preferredTenants: '',
  minLeaseDuration: '',
  petPolicy: '',
  reraNumber: '',
  address: '',
  locality: '',
  city: '',
  state: '',
  pinCode: '',
  lat: '',
  lng: '',
  amenities: [],
  images: [],
  videos: [],
  listingStatus: 'pending',
};

export const OwnerDashboardPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'overview';

  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProperty);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, iRes, vRes] = await Promise.all([
        api.get('/properties/my'),
        api.get('/inquiries/received'),
        api.get('/site-visits/received'),
      ]);
      setListings(pRes.data.data || []);
      setInquiries(iRes.data.data || []);
      setVisits(vRes.data.data || []);
    } catch {
      toast.error('Failed to load workspace data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadFiles(files, 'properties');
      setForm((f) => ({
        ...f,
        images: [...f.images, ...uploaded.map((u, idx) => ({ ...u, isPrimary: f.images.length === 0 && idx === 0 }))],
      }));
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch (err) {
      toast.error(err.userMessage || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadFiles(files, 'videos');
      setForm((f) => ({ ...f, videos: [...f.videos, ...uploaded] }));
      toast.success('Video uploaded');
    } catch (err) {
      toast.error(err.userMessage || 'Video upload failed');
    } finally {
      setUploading(false);
    }
  };

  const toggleAmenity = (amenity) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(amenity)
        ? f.amenities.filter((a) => a !== amenity)
        : [...f.amenities, amenity],
    }));
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      ...emptyProperty,
      ...p,
      price: p.price ?? '',
      securityDeposit: p.securityDeposit ?? '',
      maintenanceCharges: p.maintenanceCharges ?? '',
      area: p.area ?? '',
      bedrooms: p.bedrooms ?? '',
      bathrooms: p.bathrooms ?? '',
      balconies: p.balconies ?? '',
      floorNumber: p.floorNumber ?? '',
      totalFloors: p.totalFloors ?? '',
      lat: p.geoCoordinates?.lat ?? '',
      lng: p.geoCoordinates?.lng ?? '',
      amenities: p.amenities || [],
      images: p.images || [],
      videos: p.videos || [],
    });
    setParams({ tab: 'add' });
  };

  const handleSubmit = async (e, submitStatus = 'pending') => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        area: form.area !== '' ? Number(form.area) : undefined,
        bedrooms: form.bedrooms !== '' ? Number(form.bedrooms) : undefined,
        bathrooms: form.bathrooms !== '' ? Number(form.bathrooms) : undefined,
        balconies: form.balconies !== '' ? Number(form.balconies) : undefined,
        floorNumber: form.floorNumber !== '' ? Number(form.floorNumber) : undefined,
        totalFloors: form.totalFloors !== '' ? Number(form.totalFloors) : undefined,
        securityDeposit: form.securityDeposit !== '' ? Number(form.securityDeposit) : undefined,
        maintenanceCharges: form.maintenanceCharges !== '' ? Number(form.maintenanceCharges) : undefined,
        listingStatus: submitStatus,
      };
      if (form.lat !== '' && form.lng !== '') {
        payload.geoCoordinates = { lat: Number(form.lat), lng: Number(form.lng) };
      }
      delete payload.lat;
      delete payload.lng;

      if (editingId) {
        await api.put(`/properties/${editingId}`, payload);
        toast.success('Property updated');
      } else {
        await api.post('/properties', payload);
        toast.success(submitStatus === 'draft' ? 'Saved as draft' : 'Submitted for admin approval');
      }
      setEditingId(null);
      setForm(emptyProperty);
      setParams({ tab: 'listings' });
      loadData();
    } catch (err) {
      toast.error(err.userMessage || 'Could not save property');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this property listing permanently?')) return;
    try {
      await api.delete(`/properties/${id}`);
      toast.success('Property deleted');
      loadData();
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const updateInquiryStatus = async (id, status) => {
    try {
      await api.put(`/inquiries/${id}`, { status });
      toast.success(`Lead marked ${status}`);
      loadData();
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const updateVisitStatus = async (id, status) => {
    try {
      await api.put(`/site-visits/${id}`, { status });
      toast.success(`Visit marked ${status}`);
      loadData();
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const publishedCount = listings.filter((l) => ['published', 'approved'].includes(l.listingStatus)).length;
  const pendingCount = listings.filter((l) => ['pending', 'submitted'].includes(l.listingStatus)).length;
  const totalViews = listings.reduce((acc, l) => acc + (l.viewsCount || 0), 0);

  return (
    <>
      <SEO title="Owner & Agent Studio — Ravi Properties" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 capitalize">
              {user?.role} Studio
            </p>
            <h1 className="font-display text-3xl font-bold text-brand-900">Property Management Console</h1>
          </div>
          <button
            onClick={() => {
              setEditingId(null);
              setForm(emptyProperty);
              setParams({ tab: 'add' });
            }}
            className="btn-gold"
          >
            <PlusCircle className="h-4 w-4" /> Add New Property
          </button>
        </div>

        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-stone-line pb-3">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'listings', label: `My Listings (${listings.length})`, icon: Building2 },
            { id: 'add', label: editingId ? 'Edit Property' : 'Post Property', icon: PlusCircle },
            { id: 'inquiries', label: `Leads (${inquiries.length})`, icon: MessageSquare },
            { id: 'visits', label: `Site Visits (${visits.length})`, icon: Calendar },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setParams({ tab: t.id })}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === t.id
                  ? 'bg-brand-900 text-white'
                  : 'border border-stone-line bg-white text-stone-muted hover:text-brand-900'
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-56 animate-pulse rounded-2xl bg-stone-200" />
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Published Listings', value: publishedCount },
                  { label: 'Pending Approval', value: pendingCount },
                  { label: 'Total Views', value: totalViews },
                  { label: 'Leads Received', value: inquiries.length },
                ].map((k) => (
                  <div key={k.label} className="card p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-muted">{k.label}</p>
                    <p className="mt-2 tabular-nums font-display text-3xl font-bold text-brand-900">{k.value}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'listings' && (
              listings.length === 0 ? (
                <EmptyState
                  title="No listings posted yet"
                  description="Add your first property with photos, pricing, and specs to start receiving inquiries."
                  action={<button onClick={() => setParams({ tab: 'add' })} className="btn-primary">Post Property</button>}
                />
              ) : (
                <div className="space-y-4">
                  {listings.map((p) => (
                    <div key={p._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                      <img src={getPrimaryImage(p)} alt={p.title} className="h-28 w-full rounded-xl object-cover sm:w-40" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={p.listingStatus} />
                          <StatusBadge status={p.verificationStatus} />
                          <span className="text-xs font-semibold uppercase text-gold-700">{p.listingType}</span>
                        </div>
                        <h3 className="mt-1 truncate font-display text-xl font-semibold text-brand-900">{p.title}</h3>
                        <p className="text-xs text-stone-muted">
                          {p.locality}, {p.city} • {formatCurrency(p.price, p.listingType)} • {p.viewsCount || 0} views • {p.inquiriesCount || 0} leads
                        </p>
                        {p.listingStatus === 'rejected' && p.rejectionReason && (
                          <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-800">
                            Admin Feedback: {p.rejectionReason}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Link to={`/properties/${p.slug}`} className="btn-outline !p-2" title="Preview">
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button onClick={() => startEdit(p)} className="btn-outline !p-2" title="Edit">
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(p._id)} className="btn-outline !p-2 !text-red-700" title="Delete">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'add' && (
              <form onSubmit={(e) => handleSubmit(e, 'pending')} className="card space-y-6 p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-stone-line pb-4">
                  <h2 className="font-display text-2xl font-bold text-brand-900">
                    {editingId ? 'Edit Property Listing' : 'Add New Property'}
                  </h2>
                  {editingId && (
                    <button type="button" onClick={() => { setEditingId(null); setForm(emptyProperty); }} className="text-xs font-semibold text-gold-700 hover:underline">
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="label-field">Property Title *</label>
                    <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Sunlit 3BHK Apartment in Golf Course Extension" className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Listing Type *</label>
                    <select value={form.listingType} onChange={(e) => setForm({ ...form, listingType: e.target.value })} className="input-field">
                      <option value="sale">For Sale (Buy)</option>
                      <option value="rent">For Rent</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-field">Category *</label>
                    <select value={form.propertyCategory} onChange={(e) => setForm({ ...form, propertyCategory: e.target.value })} className="input-field">
                      {PROPERTY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label-field">{form.listingType === 'rent' ? 'Monthly Rent (₹) *' : 'Asking Price (₹) *'}</label>
                    <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" />
                  </div>
                  {form.listingType === 'rent' && (
                    <>
                      <div>
                        <label className="label-field">Security Deposit (₹)</label>
                        <input type="number" min="0" value={form.securityDeposit} onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })} className="input-field" />
                      </div>
                      <div>
                        <label className="label-field">Maintenance Charges (₹/mo)</label>
                        <input type="number" min="0" value={form.maintenanceCharges} onChange={(e) => setForm({ ...form, maintenanceCharges: e.target.value })} className="input-field" />
                      </div>
                      <div>
                        <label className="label-field">Preferred Tenants</label>
                        <input value={form.preferredTenants} onChange={(e) => setForm({ ...form, preferredTenants: e.target.value })} placeholder="Family / Working Professionals" className="input-field" />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="label-field">Area</label>
                    <input type="number" min="0" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Area Unit</label>
                    <select value={form.areaUnit} onChange={(e) => setForm({ ...form, areaUnit: e.target.value })} className="input-field">
                      {['sq.ft', 'sq.yd', 'sq.m', 'acre', 'hectare', 'bigha'].map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label-field">Bedrooms</label>
                    <input type="number" min="0" value={form.bedrooms} onChange={(e) => setForm({ ...form, bedrooms: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Bathrooms</label>
                    <input type="number" min="0" value={form.bathrooms} onChange={(e) => setForm({ ...form, bathrooms: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Furnishing</label>
                    <select value={form.furnishingStatus} onChange={(e) => setForm({ ...form, furnishingStatus: e.target.value })} className="input-field">
                      <option value="">Select</option>
                      {FURNISHING_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label-field">Construction Status</label>
                    <select value={form.constructionStatus} onChange={(e) => setForm({ ...form, constructionStatus: e.target.value })} className="input-field">
                      <option value="">Select</option>
                      {CONSTRUCTION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label-field">Parking</label>
                    <input value={form.parking} onChange={(e) => setForm({ ...form, parking: e.target.value })} placeholder="e.g. 2 Covered" className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">RERA Number (Optional)</label>
                    <input value={form.reraNumber} onChange={(e) => setForm({ ...form, reraNumber: e.target.value })} className="input-field" />
                  </div>
                </div>

                <div>
                  <label className="label-field">Description *</label>
                  <textarea required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
                </div>

                {/* Location */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="label-field">Full Address</label>
                    <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Locality *</label>
                    <input required value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">City *</label>
                    <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">State *</label>
                    <input required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">PIN Code</label>
                    <input value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Latitude (Optional)</label>
                    <input type="number" step="any" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} placeholder="28.4595" className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">Longitude (Optional)</label>
                    <input type="number" step="any" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} placeholder="77.0266" className="input-field" />
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <label className="label-field">Amenities</label>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_AMENITIES.map((a) => (
                      <button
                        type="button"
                        key={a}
                        onClick={() => toggleAmenity(a)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          form.amenities.includes(a)
                            ? 'border-brand-900 bg-brand-900 text-white'
                            : 'border-stone-line bg-white text-stone-ink hover:border-brand-700'
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Media Uploads */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="label-field">Property Images</label>
                    <label className="btn-outline w-full cursor-pointer">
                      <Upload className="h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload Images'}
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                    {form.images.length > 0 && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {form.images.map((img, i) => (
                          <div key={i} className="relative overflow-hidden rounded-lg border border-stone-line">
                            <img src={img.url} alt="" className="h-20 w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))}
                              className="absolute right-1 top-1 rounded-full bg-black/70 p-0.5 text-white"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="label-field">Property Video (Optional)</label>
                    <label className="btn-outline w-full cursor-pointer">
                      <Upload className="h-4 w-4" /> Upload Video (MP4/WebM)
                      <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
                    </label>
                    <p className="mt-2 text-xs text-stone-muted">{form.videos.length} video(s) attached</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-stone-line pt-5">
                  <button disabled={saving || uploading} type="submit" className="btn-primary">
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Submit for Approval'}
                  </button>
                  <button
                    disabled={saving || uploading}
                    type="button"
                    onClick={(e) => handleSubmit(e, 'draft')}
                    className="btn-outline"
                  >
                    Save as Draft
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'inquiries' && (
              inquiries.length === 0 ? (
                <EmptyState icon={MessageSquare} title="No leads received yet" description="Incoming buyer and tenant inquiries for your listings will appear here." />
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div key={inq._id} className="card flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-brand-900">{inq.name}</span>
                          <span className="text-xs text-stone-muted">{inq.phone} • {inq.email}</span>
                          <StatusBadge status={inq.status} />
                        </div>
                        <p className="text-xs font-semibold text-gold-700">{inq.property?.title}</p>
                        <p className="text-sm text-stone-ink">{inq.message}</p>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) => updateInquiryStatus(inq._id, e.target.value)}
                        className="input-field !w-auto"
                      >
                        {INQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'visits' && (
              visits.length === 0 ? (
                <EmptyState icon={Calendar} title="No site visit requests yet" />
              ) : (
                <div className="space-y-4">
                  {visits.map((v) => (
                    <div key={v._id} className="card flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-brand-900">{v.visitorName}</span>
                          <StatusBadge status={v.status} />
                        </div>
                        <p className="text-xs text-stone-muted">{v.visitorPhone} • {v.visitorEmail}</p>
                        <p className="mt-1 text-sm font-medium text-stone-ink">
                          {v.property?.title} — {formatDate(v.preferredDate)} at {v.preferredTime}
                        </p>
                      </div>
                      <select
                        value={v.status}
                        onChange={(e) => updateVisitStatus(v._id, e.target.value)}
                        className="input-field !w-auto"
                      >
                        {VISIT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              )
            )}
          </>
        )}
      </div>
    </>
  );
};
