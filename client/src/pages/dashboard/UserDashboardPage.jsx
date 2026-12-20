import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Heart,
  MessageSquare,
  Calendar,
  Bell,
  User,
  Trash2,
  CheckCheck,
  Upload,
} from 'lucide-react';
import { api, uploadFiles } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { SEO } from '../../components/common/SEO';
import { formatCurrency, formatDate, getPrimaryImage } from '../../utils/format';

export const UserDashboardPage = () => {
  const { user, refreshUser, toggleWishlist } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'overview';

  const [wishlist, setWishlist] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    state: user?.state || '',
    bio: user?.bio || '',
  });
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [wRes, iRes, vRes, nRes] = await Promise.all([
        api.get('/wishlist'),
        api.get('/inquiries/my'),
        api.get('/site-visits/my'),
        api.get('/notifications'),
      ]);
      setWishlist(wRes.data.data || []);
      setInquiries(iRes.data.data || []);
      setVisits(vRes.data.data || []);
      setNotifications(nRes.data.data || []);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        city: user.city || '',
        state: user.state || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const unread = notifications.filter((n) => !n.isRead).length;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
    { id: 'visits', label: `Site Visits (${visits.length})`, icon: Calendar },
    { id: 'notifications', label: `Notifications${unread ? ` (${unread})` : ''}`, icon: Bell },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleCancelVisit = async (id) => {
    try {
      await api.put(`/site-visits/${id}`, { status: 'Cancelled' });
      toast.success('Site visit cancelled');
      loadData();
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const handleMarkAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    toast.success('All notifications marked read');
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const [uploaded] = await uploadFiles([file], 'avatars');
      await api.put('/auth/profile', { avatar: uploaded });
      await refreshUser();
      toast.success('Profile photo updated');
    } catch (err) {
      toast.error(err.userMessage || 'Upload failed');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwdForm);
      toast.success('Password changed successfully');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  return (
    <>
      <SEO title="My Dashboard — Ravi Properties" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 capitalize">
              {user?.role} Dashboard
            </p>
            <h1 className="font-display text-3xl font-bold text-brand-900">Welcome, {user?.name}</h1>
          </div>
          <Link to="/buy" className="btn-primary">Browse Properties</Link>
        </div>

        {/* Tabs */}
        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-stone-line pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setParams({ tab: t.id })}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeTab === t.id
                    ? 'bg-brand-900 text-white'
                    : 'bg-white text-stone-muted border border-stone-line hover:text-brand-900'
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Saved Properties', value: wishlist.length, tab: 'wishlist' },
                    { label: 'My Inquiries', value: inquiries.length, tab: 'inquiries' },
                    { label: 'Site Visits', value: visits.length, tab: 'visits' },
                    { label: 'Unread Alerts', value: unread, tab: 'notifications' },
                  ].map((s) => (
                    <button
                      key={s.label}
                      onClick={() => setParams({ tab: s.tab })}
                      className="card p-5 text-left transition hover:border-brand-700"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-stone-muted">{s.label}</p>
                      <p className="mt-2 tabular-nums font-display text-3xl font-bold text-brand-900">{s.value}</p>
                    </button>
                  ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="card p-6">
                    <h2 className="font-display text-xl font-semibold text-brand-900">Recent Inquiries</h2>
                    {inquiries.length === 0 ? (
                      <p className="mt-3 text-sm text-stone-muted">You haven’t sent any inquiries yet.</p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {inquiries.slice(0, 4).map((inq) => (
                          <div key={inq._id} className="flex items-center justify-between gap-3 rounded-lg border border-stone-line p-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-stone-ink">
                                {inq.property?.title || 'General Inquiry'}
                              </p>
                              <p className="text-xs text-stone-muted">{formatDate(inq.createdAt)}</p>
                            </div>
                            <StatusBadge status={inq.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="card p-6">
                    <h2 className="font-display text-xl font-semibold text-brand-900">Upcoming Site Visits</h2>
                    {visits.length === 0 ? (
                      <p className="mt-3 text-sm text-stone-muted">No site visits scheduled yet.</p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {visits.slice(0, 4).map((v) => (
                          <div key={v._id} className="flex items-center justify-between gap-3 rounded-lg border border-stone-line p-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-stone-ink">{v.property?.title}</p>
                              <p className="text-xs text-stone-muted">{formatDate(v.preferredDate)} • {v.preferredTime}</p>
                            </div>
                            <StatusBadge status={v.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'wishlist' && (
              wishlist.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Your wishlist is empty"
                  description="Tap the heart icon on any property to save it here for quick comparison."
                  action={<Link to="/buy" className="btn-primary">Explore Listings</Link>}
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {wishlist.map((w) => (
                    <div key={w._id} className="card overflow-hidden">
                      <Link to={`/properties/${w.property.slug}`}>
                        <img src={getPrimaryImage(w.property)} alt={w.property.title} className="h-44 w-full object-cover" />
                      </Link>
                      <div className="p-4">
                        <p className="tabular-nums text-lg font-bold text-brand-900">
                          {formatCurrency(w.property.price, w.property.listingType)}
                          {w.property.listingType === 'rent' ? '/mo' : ''}
                        </p>
                        <Link to={`/properties/${w.property.slug}`} className="mt-1 block truncate font-display text-lg font-semibold text-stone-ink hover:text-brand-800">
                          {w.property.title}
                        </Link>
                        <p className="text-xs text-stone-muted">{w.property.locality}, {w.property.city}</p>
                        <button
                          onClick={async () => {
                            await toggleWishlist(w.property._id);
                            setWishlist((prev) => prev.filter((item) => item._id !== w._id));
                            toast.success('Removed from wishlist');
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'inquiries' && (
              inquiries.length === 0 ? (
                <EmptyState icon={MessageSquare} title="No inquiries yet" description="Send an inquiry on any property to track its progress here." />
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div key={inq._id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {inq.property ? (
                            <Link to={`/properties/${inq.property.slug}`} className="font-display text-lg font-semibold text-brand-900 hover:underline">
                              {inq.property.title}
                            </Link>
                          ) : (
                            <span className="font-display text-lg font-semibold text-brand-900">General Contact Inquiry</span>
                          )}
                          <StatusBadge status={inq.status} />
                        </div>
                        <p className="text-sm text-stone-ink">{inq.message}</p>
                        <p className="text-xs text-stone-muted">
                          Sent {formatDate(inq.createdAt)}
                          {inq.assignedAgent ? ` • Advisor: ${inq.assignedAgent.name} (${inq.assignedAgent.phone})` : ''}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'visits' && (
              visits.length === 0 ? (
                <EmptyState icon={Calendar} title="No site visits scheduled" description="Request a tour directly from any property detail page." />
              ) : (
                <div className="space-y-4">
                  {visits.map((v) => (
                    <div key={v._id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link to={`/properties/${v.property?.slug}`} className="font-display text-lg font-semibold text-brand-900 hover:underline">
                            {v.property?.title}
                          </Link>
                          <StatusBadge status={v.status} />
                        </div>
                        <p className="mt-1 text-sm text-stone-muted">
                          {formatDate(v.preferredDate)} at {v.preferredTime} • {v.property?.locality}, {v.property?.city}
                        </p>
                        {v.notes && <p className="mt-1 text-xs text-stone-ink">Notes: {v.notes}</p>}
                      </div>
                      {['Pending', 'Confirmed', 'Rescheduled'].includes(v.status) && (
                        <button onClick={() => handleCancelVisit(v._id)} className="btn-outline !text-red-700 hover:!border-red-400">
                          Cancel Visit
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}

            {activeTab === 'notifications' && (
              <div className="card p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-brand-900">Notifications</h2>
                  {unread > 0 && (
                    <button onClick={handleMarkAllRead} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-900 hover:underline">
                      <CheckCheck className="h-4 w-4" /> Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="text-sm text-stone-muted">You’re all caught up.</p>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div key={n._id} className={`rounded-lg border p-4 ${n.isRead ? 'border-stone-line bg-white' : 'border-gold-400 bg-gold-50/50'}`}>
                        <p className="text-sm font-semibold text-brand-900">{n.title}</p>
                        <p className="mt-0.5 text-sm text-stone-ink">{n.message}</p>
                        <p className="mt-1 text-xs text-stone-muted">{formatDate(n.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form onSubmit={handleProfileSave} className="card space-y-4 p-6">
                  <h2 className="font-display text-xl font-semibold text-brand-900">Personal Details</h2>
                  <div className="flex items-center gap-4">
                    {user?.avatar?.url ? (
                      <img src={user.avatar.url} alt="" className="h-16 w-16 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-900 text-2xl font-bold text-gold-400">
                        {user?.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <label className="btn-outline cursor-pointer !py-2 !text-xs">
                      <Upload className="h-3.5 w-3.5" /> Change Photo
                      <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-field">Name</label>
                      <input required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="input-field" />
                    </div>
                    <div>
                      <label className="label-field">Phone</label>
                      <input required value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="input-field" />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="label-field">City</label>
                      <input value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} className="input-field" />
                    </div>
                    <div>
                      <label className="label-field">State</label>
                      <input value={profileForm.state} onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })} className="input-field" />
                    </div>
                  </div>
                  <div>
                    <label className="label-field">Bio</label>
                    <textarea rows={3} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} className="input-field" />
                  </div>
                  <button disabled={saving} type="submit" className="btn-primary">
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </form>

                <form onSubmit={handlePasswordChange} className="card h-fit space-y-4 p-6">
                  <h2 className="font-display text-xl font-semibold text-brand-900">Change Password</h2>
                  <div>
                    <label className="label-field">Current Password</label>
                    <input required type="password" value={pwdForm.currentPassword} onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="label-field">New Password</label>
                    <input required minLength={6} type="password" value={pwdForm.newPassword} onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })} className="input-field" />
                  </div>
                  <button type="submit" className="btn-primary">Update Password</button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};
