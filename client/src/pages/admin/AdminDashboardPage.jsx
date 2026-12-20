import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  MessageSquare,
  Calendar,
  Globe,
  Settings,
  ShieldAlert,
  Check,
  X,
  Star,
  ShieldCheck,
  Trash2,
  Plus,
  Edit3,
  LogOut,
  Menu,
  ExternalLink,
  Upload,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { api, uploadFiles } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { Logo } from '../../components/common/Logo';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { SEO } from '../../components/common/SEO';
import {
  PROPERTY_CATEGORIES,
  FURNISHING_OPTIONS,
  CONSTRUCTION_OPTIONS,
  INQUIRY_STATUSES,
  VISIT_STATUSES,
  formatCurrency,
  formatDate,
} from '../../utils/format';

const COLORS = ['#133026', '#c49a52', '#2d6a4f', '#8d682a'];

const emptyProp = {
  title: '',
  description: '',
  listingType: 'sale',
  propertyCategory: 'Apartment/Flat',
  price: '',
  securityDeposit: '',
  maintenanceCharges: '',
  area: '',
  areaUnit: 'sq.yd',
  bedrooms: '',
  bathrooms: '',
  furnishingStatus: '',
  constructionStatus: 'Ready to Move',
  locality: '',
  city: 'Rohtak',
  state: 'Haryana',
  pinCode: '',
  address: '',
  reraNumber: '',
  parking: '',
  listingStatus: 'published',
  verificationStatus: 'verified',
  featured: false,
  assignedAgent: '',
  images: [],
};

export const AdminDashboardPage = () => {
  const { user, logout } = useAuth();
  const { refreshSettings } = useSettings();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'overview';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [visits, setVisits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [locations, setLocations] = useState([]);
  const [settingsForm, setSettingsForm] = useState(null);
  const [sysStatus, setSysStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  const [propFilter, setPropFilter] = useState({ q: '', status: '' });
  const [userFilter, setUserFilter] = useState({ q: '', role: '' });
  const [inqFilter, setInqFilter] = useState({ q: '', status: '' });
  const [selectedIds, setSelectedIds] = useState([]);
  const [rejectModal, setRejectModal] = useState({ open: false, id: null, reason: '' });
  const [propModal, setPropModal] = useState({ open: false, editingId: null });
  const [propForm, setPropForm] = useState(emptyProp);
  const [uploading, setUploading] = useState(false);
  const [savingProp, setSavingProp] = useState(false);
  const [noteInput, setNoteInput] = useState({});

  const [newTest, setNewTest] = useState({ name: '', role: 'Home Buyer', location: '', content: '', rating: 5 });
  const [newLoc, setNewLoc] = useState({ name: '', city: '', state: 'Haryana', description: '', imageUrl: '' });

  const agents = users.filter((u) => u.role === 'agent' || u.role === 'admin');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, pr, us, inq, vis, lg, ts, lc, st, sys] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/properties', { params: { limit: 100 } }),
        api.get('/admin/users'),
        api.get('/admin/inquiries'),
        api.get('/admin/site-visits'),
        api.get('/admin/logs'),
        api.get('/admin/testimonials'),
        api.get('/admin/locations'),
        api.get('/cms/settings'),
        api.get('/admin/system-status'),
      ]);
      setOverview(ov.data.data);
      setProperties(pr.data.data || []);
      setUsers(us.data.data || []);
      setInquiries(inq.data.data || []);
      setVisits(vis.data.data || []);
      setLogs(lg.data.data || []);
      setTestimonials(ts.data.data || []);
      setLocations(lc.data.data || []);
      setSettingsForm(st.data.data);
      setSysStatus(sys.data.data);
    } catch (err) {
      toast.error(err.userMessage || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const refreshOverview = async () => {
    const res = await api.get('/admin/dashboard');
    setOverview(res.data.data);
  };

  const refreshProps = async (override = propFilter) => {
    const res = await api.get('/admin/properties', {
      params: { limit: 100, status: override.status || undefined, q: override.q || undefined },
    });
    setProperties(res.data.data || []);
    setSelectedIds([]);
  };

  const openAddProperty = () => {
    setPropForm(emptyProp);
    setPropModal({ open: true, editingId: null });
  };

  const openEditProperty = (p) => {
    setPropForm({
      ...emptyProp,
      ...p,
      price: p.price ?? '',
      area: p.area ?? '',
      bedrooms: p.bedrooms ?? '',
      bathrooms: p.bathrooms ?? '',
      securityDeposit: p.securityDeposit ?? '',
      maintenanceCharges: p.maintenanceCharges ?? '',
      assignedAgent: p.assignedAgent?._id || p.assignedAgent || '',
      images: p.images || [],
    });
    setPropModal({ open: true, editingId: p._id });
  };

  const handlePropImageUpload = async (e) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const uploaded = await uploadFiles(e.target.files, 'properties');
      setPropForm((f) => ({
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

  const saveProperty = async (e) => {
    e.preventDefault();
    setSavingProp(true);
    try {
      const payload = {
        ...propForm,
        price: Number(propForm.price),
        area: propForm.area !== '' ? Number(propForm.area) : undefined,
        bedrooms: propForm.bedrooms !== '' ? Number(propForm.bedrooms) : undefined,
        bathrooms: propForm.bathrooms !== '' ? Number(propForm.bathrooms) : undefined,
        securityDeposit: propForm.securityDeposit !== '' ? Number(propForm.securityDeposit) : undefined,
        maintenanceCharges: propForm.maintenanceCharges !== '' ? Number(propForm.maintenanceCharges) : undefined,
        assignedAgent: propForm.assignedAgent || undefined,
      };
      if (propModal.editingId) {
        await api.put(`/properties/${propModal.editingId}`, payload);
        toast.success('Property updated');
      } else {
        await api.post('/properties', payload);
        toast.success('Property added');
      }
      setPropModal({ open: false, editingId: null });
      await Promise.all([refreshProps(), refreshOverview()]);
    } catch (err) {
      toast.error(err.userMessage || 'Could not save property');
    } finally {
      setSavingProp(false);
    }
  };

  const handleApprove = async (id) => {
    await api.patch(`/admin/properties/${id}/approve`, { verify: true });
    toast.success('Property approved & published');
    await Promise.all([refreshProps(), refreshOverview()]);
  };

  const handleReject = async (e) => {
    e.preventDefault();
    await api.patch(`/admin/properties/${rejectModal.id}/reject`, { reason: rejectModal.reason });
    toast.success('Property rejected');
    setRejectModal({ open: false, id: null, reason: '' });
    await Promise.all([refreshProps(), refreshOverview()]);
  };

  const handleDeleteProp = async (id) => {
    if (!confirm('Delete this property permanently?')) return;
    await api.delete(`/properties/${id}`);
    toast.success('Property deleted');
    await Promise.all([refreshProps(), refreshOverview()]);
  };

  const toggleFlag = async (p, field, value) => {
    await api.patch(`/admin/properties/${p._id}`, { [field]: value });
    toast.success('Updated');
    await Promise.all([refreshProps(), refreshOverview()]);
  };

  const handleBulk = async (action) => {
    if (!selectedIds.length) return;
    if (action === 'delete' && !confirm(`Delete ${selectedIds.length} properties permanently?`)) return;
    await api.post('/admin/properties/bulk', { ids: selectedIds, action });
    toast.success(`Bulk action "${action}" complete`);
    await Promise.all([refreshProps(), refreshOverview()]);
  };

  const handleUserPatch = async (id, patch) => {
    try {
      await api.put(`/admin/users/${id}`, patch);
      toast.success('User updated');
      const res = await api.get('/admin/users');
      setUsers(res.data.data || []);
    } catch (err) {
      toast.error(err.userMessage || 'Could not update user');
    }
  };

  const handleInquiryUpdate = async (id, patch) => {
    try {
      await api.put(`/inquiries/${id}`, patch);
      toast.success('Inquiry updated');
      const res = await api.get('/admin/inquiries');
      setInquiries(res.data.data || []);
      if (patch.note) setNoteInput((n) => ({ ...n, [id]: '' }));
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const handleVisitUpdate = async (id, patch) => {
    await api.put(`/site-visits/${id}`, patch);
    toast.success('Site visit updated');
    const res = await api.get('/admin/site-visits');
    setVisits(res.data.data || []);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', settingsForm);
      await refreshSettings();
      toast.success('Settings saved to database!');
    } catch (err) {
      toast.error(err.userMessage);
    }
  };

  const addTestimonial = async (e) => {
    e.preventDefault();
    await api.post('/admin/testimonials', newTest);
    setNewTest({ name: '', role: 'Home Buyer', location: '', content: '', rating: 5 });
    const res = await api.get('/admin/testimonials');
    setTestimonials(res.data.data || []);
    toast.success('Testimonial published');
  };

  const addLocation = async (e) => {
    e.preventDefault();
    await api.post('/admin/locations', newLoc);
    setNewLoc({ name: '', city: '', state: 'Haryana', description: '', imageUrl: '' });
    const res = await api.get('/admin/locations');
    setLocations(res.data.data || []);
    toast.success('Location added');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'Properties', icon: Building2, count: properties.length },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, count: inquiries.length },
    { id: 'visits', label: 'Site Visits', icon: Calendar, count: visits.length },
    { id: 'cms', label: 'Website CMS', icon: Globe },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logs', label: 'Audit Logs', icon: ShieldAlert },
  ];

  const stats = overview?.stats || {};
  const charts = overview?.charts || {};

  const filteredUsers = users.filter((u) => {
    if (userFilter.role && u.role !== userFilter.role) return false;
    if (userFilter.q) {
      const q = userFilter.q.toLowerCase();
      return u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.phone?.includes(q);
    }
    return true;
  });

  const filteredInquiries = inquiries.filter((i) => {
    if (inqFilter.status && i.status !== inqFilter.status) return false;
    if (inqFilter.q) {
      const q = inqFilter.q.toLowerCase();
      return i.name?.toLowerCase().includes(q) || i.email?.toLowerCase().includes(q) || i.phone?.includes(q);
    }
    return true;
  });

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-brand-950 text-stone-200">
      <div className="border-b border-white/10 px-5 py-5">
        <Logo light size="sm" />
        <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400">
          Admin Control Center
        </p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setParams({ tab: item.id });
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-gold-500 text-brand-950 font-semibold'
                  : 'text-stone-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" /> {item.label}
              </span>
              {item.count !== undefined && (
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? 'bg-brand-950/20' : 'bg-white/10'}`}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="space-y-2 border-t border-white/10 p-4">
        <div className="mb-2 px-2">
          <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-stone-400">{user?.email}</p>
        </div>
        <Link
          to="/"
          target="_blank"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-stone-200 hover:bg-white/10"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View Live Site
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <SEO title="Admin Console — Ravi Properties" />
      <div className="flex min-h-screen bg-ivory">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-0 h-screen">
            <SidebarContent />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="w-64 shadow-elevated">
              <SidebarContent />
            </div>
            <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
          </div>
        )}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone-line bg-white px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-stone-line p-2 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="font-display text-xl font-bold capitalize text-brand-900 sm:text-2xl">
                {navItems.find((i) => i.id === activeTab)?.label || 'Overview'}
              </h1>
            </div>
            <button onClick={openAddProperty} className="btn-primary !py-2 !text-xs">
              <Plus className="h-4 w-4" /> Add Property
            </button>
          </header>

          <main className="flex-1 p-4 sm:p-8">
            {loading ? (
              <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />
            ) : (
              <>
                {/* OVERVIEW */}
                {activeTab === 'overview' && (
                  <div className="space-y-8">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      {[
                        { label: 'Total Properties', value: stats.totalProperties ?? 0 },
                        { label: 'Published Listings', value: stats.publishedProperties ?? 0 },
                        { label: 'Pending Approvals', value: stats.pendingProperties ?? 0 },
                        { label: 'Properties for Sale', value: stats.saleProperties ?? 0 },
                        { label: 'Properties for Rent', value: stats.rentProperties ?? 0 },
                        { label: 'Total Users', value: stats.totalUsers ?? 0 },
                        { label: 'Owners / Agents', value: `${stats.totalOwners ?? 0} / ${stats.totalAgents ?? 0}` },
                        { label: 'Total / New Inquiries', value: `${stats.totalInquiries ?? 0} / ${stats.newInquiries ?? 0}` },
                        { label: 'Upcoming Site Visits', value: stats.scheduledVisits ?? 0 },
                      ].map((k) => (
                        <div key={k.label} className="card p-5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-stone-muted">{k.label}</p>
                          <p className="mt-2 tabular-nums font-display text-3xl font-bold text-brand-900">{k.value}</p>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="card p-6">
                        <h2 className="mb-4 font-display text-xl font-semibold text-brand-900">Property Categories</h2>
                        {(charts.categories || []).length === 0 ? (
                          <p className="py-12 text-center text-sm text-stone-muted">No properties added yet.</p>
                        ) : (
                          <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={charts.categories}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e6e3dd" />
                                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#133026" radius={[6, 6, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>

                      <div className="card p-6">
                        <h2 className="mb-4 font-display text-xl font-semibold text-brand-900">Buy vs Rent Distribution</h2>
                        {(stats.totalProperties || 0) === 0 ? (
                          <p className="py-12 text-center text-sm text-stone-muted">No properties available yet.</p>
                        ) : (
                          <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie data={charts.buyVsRent || []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={88} label>
                                  {(charts.buyVsRent || []).map((_entry, idx) => (
                                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="card p-6">
                      <h2 className="mb-4 font-display text-xl font-semibold text-brand-900">Listing Trends</h2>
                      {(charts.listingsOverTime || []).length === 0 ? (
                        <p className="py-10 text-center text-sm text-stone-muted">Trend data will appear once listings are added.</p>
                      ) : (
                        <div className="h-60">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={charts.listingsOverTime}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#e6e3dd" />
                              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                              <Tooltip />
                              <Line type="monotone" dataKey="count" stroke="#c49a52" strokeWidth={2.5} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* PROPERTIES */}
                {activeTab === 'properties' && (
                  <div className="space-y-4">
                    <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={propFilter.q}
                          onChange={(e) => setPropFilter({ ...propFilter, q: e.target.value })}
                          placeholder="Search title, city, ID..."
                          className="input-field !w-56"
                        />
                        <select
                          value={propFilter.status}
                          onChange={(e) => {
                            const next = { ...propFilter, status: e.target.value };
                            setPropFilter(next);
                            refreshProps(next);
                          }}
                          className="input-field !w-auto"
                        >
                          <option value="">All Statuses</option>
                          {['pending', 'published', 'draft', 'rejected', 'sold', 'rented', 'archived'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button onClick={() => refreshProps()} className="btn-primary !py-2">Filter</button>
                      </div>
                      {selectedIds.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => handleBulk('approve')} className="btn-outline !py-1.5 !text-xs">Approve</button>
                          <button onClick={() => handleBulk('verify')} className="btn-outline !py-1.5 !text-xs">Verify</button>
                          <button onClick={() => handleBulk('feature')} className="btn-outline !py-1.5 !text-xs">Feature</button>
                          <button onClick={() => handleBulk('archive')} className="btn-outline !py-1.5 !text-xs">Archive</button>
                          <button onClick={() => handleBulk('delete')} className="btn-outline !py-1.5 !text-xs !text-red-700">Delete</button>
                        </div>
                      )}
                    </div>

                    {properties.length === 0 ? (
                      <EmptyState
                        title="No properties available yet"
                        description="Add your first real listing directly from the Admin Panel or wait for owner submissions."
                        action={<button onClick={openAddProperty} className="btn-primary"><Plus className="h-4 w-4" /> Add Property</button>}
                      />
                    ) : (
                      <div className="card overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-stone-line bg-ivory text-xs uppercase text-stone-muted">
                            <tr>
                              <th className="p-3">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.length === properties.length && properties.length > 0}
                                  onChange={(e) => setSelectedIds(e.target.checked ? properties.map((p) => p._id) : [])}
                                />
                              </th>
                              <th className="p-3">Property</th>
                              <th className="p-3">Price</th>
                              <th className="p-3">Status</th>
                              <th className="p-3">Flags</th>
                              <th className="p-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-line">
                            {properties.map((p) => (
                              <tr key={p._id} className="hover:bg-ivory/60">
                                <td className="p-3">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.includes(p._id)}
                                    onChange={(e) =>
                                      setSelectedIds((ids) =>
                                        e.target.checked ? [...ids, p._id] : ids.filter((i) => i !== p._id)
                                      )
                                    }
                                  />
                                </td>
                                <td className="p-3">
                                  <Link to={`/properties/${p.slug}`} target="_blank" className="font-semibold text-brand-900 hover:underline">
                                    {p.title}
                                  </Link>
                                  <p className="text-xs text-stone-muted">
                                    {p.propertyCode} • {p.locality}, {p.city} • {p.listingType.toUpperCase()}
                                  </p>
                                </td>
                                <td className="p-3 tabular-nums font-semibold">{formatCurrency(p.price, p.listingType)}</td>
                                <td className="p-3">
                                  <select
                                    value={p.listingStatus}
                                    onChange={(e) => toggleFlag(p, 'listingStatus', e.target.value)}
                                    className="rounded border border-stone-line bg-white px-2 py-1 text-xs font-semibold capitalize"
                                  >
                                    {['pending', 'published', 'draft', 'rejected', 'sold', 'rented', 'archived'].map((s) => (
                                      <option key={s} value={s}>{s}</option>
                                    ))}
                                  </select>
                                </td>
                                <td className="p-3">
                                  <div className="flex gap-1.5">
                                    <button
                                      onClick={() => toggleFlag(p, 'verificationStatus', p.verificationStatus === 'verified' ? 'unverified' : 'verified')}
                                      title="Toggle verified"
                                      className={`rounded p-1.5 border ${p.verificationStatus === 'verified' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'border-stone-line text-stone-400'}`}
                                    >
                                      <ShieldCheck className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => toggleFlag(p, 'featured', !p.featured)}
                                      title="Toggle featured"
                                      className={`rounded p-1.5 border ${p.featured ? 'bg-gold-100 border-gold-400 text-gold-700' : 'border-stone-line text-stone-400'}`}
                                    >
                                      <Star className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="inline-flex gap-1.5">
                                    <button onClick={() => openEditProperty(p)} className="rounded-lg border border-stone-line p-1.5 hover:border-brand-900" title="Edit">
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    {p.listingStatus !== 'published' && (
                                      <button onClick={() => handleApprove(p._id)} title="Approve & Publish" className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700">
                                        <Check className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    <button onClick={() => setRejectModal({ open: true, id: p._id, reason: p.rejectionReason || '' })} title="Reject" className="rounded-lg bg-amber-50 p-1.5 text-amber-800 hover:bg-amber-100">
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                    <button onClick={() => handleDeleteProp(p._id)} title="Delete" className="rounded-lg bg-red-50 p-1.5 text-red-700 hover:bg-red-100">
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* USERS */}
                {activeTab === 'users' && (
                  <div className="space-y-4">
                    <div className="card flex flex-wrap gap-3 p-4">
                      <input
                        value={userFilter.q}
                        onChange={(e) => setUserFilter({ ...userFilter, q: e.target.value })}
                        placeholder="Search name, email, phone..."
                        className="input-field !w-64"
                      />
                      <select
                        value={userFilter.role}
                        onChange={(e) => setUserFilter({ ...userFilter, role: e.target.value })}
                        className="input-field !w-auto"
                      >
                        <option value="">All Roles</option>
                        {['buyer', 'tenant', 'owner', 'agent', 'admin'].map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div className="card overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-stone-line bg-ivory text-xs uppercase text-stone-muted">
                          <tr>
                            <th className="p-3">User</th>
                            <th className="p-3">Contact</th>
                            <th className="p-3">Role</th>
                            <th className="p-3">Activity</th>
                            <th className="p-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line">
                          {filteredUsers.map((u) => (
                            <tr key={u._id}>
                              <td className="p-3 font-semibold text-brand-900">{u.name}</td>
                              <td className="p-3 text-xs text-stone-muted">{u.email}<br />{u.phone}</td>
                              <td className="p-3">
                                <select
                                  value={u.role}
                                  onChange={(e) => handleUserPatch(u._id, { role: e.target.value })}
                                  className="rounded border border-stone-line bg-white px-2 py-1 text-xs font-semibold capitalize"
                                >
                                  {['buyer', 'tenant', 'owner', 'agent', 'admin'].map((r) => (
                                    <option key={r} value={r}>{r}</option>
                                  ))}
                                </select>
                              </td>
                              <td className="p-3 text-xs text-stone-muted">
                                {u.propertiesCount || 0} listings • {u.inquiriesCount || 0} inquiries
                              </td>
                              <td className="p-3">
                                <button
                                  onClick={() => handleUserPatch(u._id, { isActive: !u.isActive })}
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${u.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}
                                >
                                  {u.isActive ? 'Active' : 'Deactivated'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* INQUIRIES */}
                {activeTab === 'inquiries' && (
                  <div className="space-y-4">
                    <div className="card flex flex-wrap gap-3 p-4">
                      <input
                        value={inqFilter.q}
                        onChange={(e) => setInqFilter({ ...inqFilter, q: e.target.value })}
                        placeholder="Search leads..."
                        className="input-field !w-60"
                      />
                      <select
                        value={inqFilter.status}
                        onChange={(e) => setInqFilter({ ...inqFilter, status: e.target.value })}
                        className="input-field !w-auto"
                      >
                        <option value="">All Statuses</option>
                        {INQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    {filteredInquiries.length === 0 ? (
                      <EmptyState icon={MessageSquare} title="No inquiries received yet" description="Customer property and contact inquiries will appear here automatically." />
                    ) : (
                      filteredInquiries.map((inq) => (
                        <div key={inq._id} className="card space-y-3 p-5">
                          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-brand-900">{inq.name}</span>
                                <span className="text-xs text-stone-muted">{inq.phone} • {inq.email}</span>
                                <StatusBadge status={inq.status} />
                              </div>
                              <p className="text-xs font-semibold text-gold-700">
                                {inq.property?.title || 'General Inquiry'} • {formatDate(inq.createdAt)}
                              </p>
                              <p className="text-sm text-stone-ink">{inq.message}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <select
                                value={inq.assignedAgent?._id || ''}
                                onChange={(e) => handleInquiryUpdate(inq._id, { assignedAgent: e.target.value || null })}
                                className="input-field !w-auto !py-1.5 !text-xs"
                              >
                                <option value="">Assign Advisor…</option>
                                {agents.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
                              </select>
                              <select
                                value={inq.status}
                                onChange={(e) => handleInquiryUpdate(inq._id, { status: e.target.value })}
                                className="input-field !w-auto !py-1.5 !text-xs"
                              >
                                {INQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>
                            </div>
                          </div>
                          {inq.internalNotes?.length > 0 && (
                            <div className="space-y-1 rounded-lg bg-ivory p-3 text-xs">
                              {inq.internalNotes.map((n, i) => (
                                <p key={i} className="text-stone-ink">• {n.text} <span className="text-stone-muted">({formatDate(n.addedAt)})</span></p>
                              ))}
                            </div>
                          )}
                          <div className="flex gap-2">
                            <input
                              value={noteInput[inq._id] || ''}
                              onChange={(e) => setNoteInput({ ...noteInput, [inq._id]: e.target.value })}
                              placeholder="Add internal note…"
                              className="input-field !py-1.5 !text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => noteInput[inq._id]?.trim() && handleInquiryUpdate(inq._id, { note: noteInput[inq._id] })}
                              className="btn-outline !py-1.5 !text-xs"
                            >
                              Save Note
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* SITE VISITS */}
                {activeTab === 'visits' && (
                  visits.length === 0 ? (
                    <EmptyState icon={Calendar} title="No site visit requests yet" description="Scheduled property tours from buyers and tenants will appear here." />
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
                            <p className="mt-1 text-sm font-medium">{v.property?.title} — {formatDate(v.preferredDate)} at {v.preferredTime}</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <select
                              value={v.assignedAgent?._id || ''}
                              onChange={(e) => handleVisitUpdate(v._id, { assignedAgent: e.target.value || null })}
                              className="input-field !w-auto !py-1.5 !text-xs"
                            >
                              <option value="">Assign Advisor…</option>
                              {agents.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
                            </select>
                            <select
                              value={v.status}
                              onChange={(e) => handleVisitUpdate(v._id, { status: e.target.value })}
                              className="input-field !w-auto !py-1.5 !text-xs"
                            >
                              {VISIT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* WEBSITE CMS */}
                {activeTab === 'cms' && settingsForm && (
                  <div className="space-y-8">
                    <form onSubmit={saveSettings} className="card space-y-5 p-6">
                      <h2 className="font-display text-2xl font-bold text-brand-900">Homepage & SEO Content</h2>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="label-field">Hero Title</label>
                          <input value={settingsForm.heroTitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">Hero Background Image URL</label>
                          <input value={settingsForm.heroImageUrl || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroImageUrl: e.target.value })} placeholder="Optional image URL" className="input-field" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="label-field">Hero Subtitle</label>
                          <textarea rows={2} value={settingsForm.heroSubtitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">About Us Title</label>
                          <input value={settingsForm.aboutTitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, aboutTitle: e.target.value })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">Footer Text</label>
                          <input value={settingsForm.footerText || ''} onChange={(e) => setSettingsForm({ ...settingsForm, footerText: e.target.value })} className="input-field" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="label-field">About Us Content</label>
                          <textarea rows={3} value={settingsForm.aboutContent || ''} onChange={(e) => setSettingsForm({ ...settingsForm, aboutContent: e.target.value })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">SEO Meta Title</label>
                          <input value={settingsForm.seo?.metaTitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, seo: { ...settingsForm.seo, metaTitle: e.target.value } })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">SEO Meta Description</label>
                          <input value={settingsForm.seo?.metaDescription || ''} onChange={(e) => setSettingsForm({ ...settingsForm, seo: { ...settingsForm.seo, metaDescription: e.target.value } })} className="input-field" />
                        </div>
                      </div>
                      <button type="submit" className="btn-primary">Save Content</button>
                    </form>

                    {/* Testimonials */}
                    <div className="card p-6">
                      <h2 className="font-display text-xl font-bold text-brand-900">Testimonials</h2>
                      <form onSubmit={addTestimonial} className="mt-4 grid gap-3 sm:grid-cols-4">
                        <input required placeholder="Client name" value={newTest.name} onChange={(e) => setNewTest({ ...newTest, name: e.target.value })} className="input-field" />
                        <input placeholder="Role" value={newTest.role} onChange={(e) => setNewTest({ ...newTest, role: e.target.value })} className="input-field" />
                        <input placeholder="City" value={newTest.location} onChange={(e) => setNewTest({ ...newTest, location: e.target.value })} className="input-field" />
                        <button type="submit" className="btn-gold"><Plus className="h-4 w-4" /> Publish</button>
                        <textarea required rows={2} placeholder="Customer review..." value={newTest.content} onChange={(e) => setNewTest({ ...newTest, content: e.target.value })} className="input-field sm:col-span-4" />
                      </form>
                      <div className="mt-4 space-y-2">
                        {testimonials.length === 0 ? (
                          <p className="text-sm text-stone-muted">No testimonials published yet.</p>
                        ) : (
                          testimonials.map((t) => (
                            <div key={t._id} className="flex items-center justify-between gap-4 rounded-lg border border-stone-line p-3">
                              <div>
                                <p className="text-sm font-semibold">{t.name} <span className="text-xs font-normal text-stone-muted">({t.role}, {t.location})</span></p>
                                <p className="text-xs text-stone-muted">{t.content}</p>
                              </div>
                              <button onClick={async () => { await api.delete(`/admin/testimonials/${t._id}`); setTestimonials((prev) => prev.filter((x) => x._id !== t._id)); toast.success('Deleted'); }} className="text-red-600">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Popular Locations */}
                    <div className="card p-6">
                      <h2 className="font-display text-xl font-bold text-brand-900">Popular Locations</h2>
                      <form onSubmit={addLocation} className="mt-4 grid gap-3 sm:grid-cols-4">
                        <input required placeholder="Area / Sector" value={newLoc.name} onChange={(e) => setNewLoc({ ...newLoc, name: e.target.value })} className="input-field" />
                        <input required placeholder="City" value={newLoc.city} onChange={(e) => setNewLoc({ ...newLoc, city: e.target.value })} className="input-field" />
                        <input required placeholder="State" value={newLoc.state} onChange={(e) => setNewLoc({ ...newLoc, state: e.target.value })} className="input-field" />
                        <button type="submit" className="btn-gold"><Plus className="h-4 w-4" /> Add</button>
                        <input placeholder="Image URL (optional)" value={newLoc.imageUrl} onChange={(e) => setNewLoc({ ...newLoc, imageUrl: e.target.value })} className="input-field sm:col-span-2" />
                        <input placeholder="Short description" value={newLoc.description} onChange={(e) => setNewLoc({ ...newLoc, description: e.target.value })} className="input-field sm:col-span-2" />
                      </form>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {locations.length === 0 ? (
                          <p className="text-sm text-stone-muted">No popular locations configured yet.</p>
                        ) : (
                          locations.map((l) => (
                            <div key={l._id} className="flex items-center justify-between rounded-lg border border-stone-line p-3">
                              <div>
                                <p className="text-sm font-semibold">{l.name}</p>
                                <p className="text-xs text-stone-muted">{l.city}, {l.state}</p>
                              </div>
                              <button onClick={async () => { await api.delete(`/admin/locations/${l._id}`); setLocations((prev) => prev.filter((x) => x._id !== l._id)); toast.success('Deleted'); }} className="text-red-600">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* SETTINGS */}
                {activeTab === 'settings' && settingsForm && (
                  <div className="space-y-6">
                    <form onSubmit={saveSettings} className="card space-y-5 p-6">
                      <h2 className="font-display text-2xl font-bold text-brand-900">Business Contact & Branding Settings</h2>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="label-field">Business Name</label>
                          <input value={settingsForm.siteName || ''} onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">Phone Number</label>
                          <input value={settingsForm.contact?.phone || ''} onChange={(e) => setSettingsForm({ ...settingsForm, contact: { ...settingsForm.contact, phone: e.target.value } })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">WhatsApp Number (with 91 country code)</label>
                          <input value={settingsForm.contact?.whatsapp || ''} onChange={(e) => setSettingsForm({ ...settingsForm, contact: { ...settingsForm.contact, whatsapp: e.target.value } })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">Business Email</label>
                          <input value={settingsForm.contact?.email || ''} onChange={(e) => setSettingsForm({ ...settingsForm, contact: { ...settingsForm.contact, email: e.target.value } })} className="input-field" />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="label-field">Business Address</label>
                          <input value={settingsForm.contact?.address || ''} onChange={(e) => setSettingsForm({ ...settingsForm, contact: { ...settingsForm.contact, address: e.target.value } })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">Currency</label>
                          <input value={settingsForm.currency || 'INR'} onChange={(e) => setSettingsForm({ ...settingsForm, currency: e.target.value })} className="input-field" />
                        </div>
                        <div>
                          <label className="label-field">Default Measurement Unit</label>
                          <select value={settingsForm.defaultAreaUnit || 'sq.yd'} onChange={(e) => setSettingsForm({ ...settingsForm, defaultAreaUnit: e.target.value })} className="input-field">
                            {['sq.ft', 'sq.yd', 'sq.m', 'acre', 'hectare', 'bigha'].map((u) => <option key={u} value={u}>{u}</option>)}
                          </select>
                        </div>
                        <label className="flex items-center gap-2 text-sm font-medium">
                          <input type="checkbox" checked={Boolean(settingsForm.enablePGCategory)} onChange={(e) => setSettingsForm({ ...settingsForm, enablePGCategory: e.target.checked })} />
                          Enable PG / Accommodation category
                        </label>
                        <label className="flex items-center gap-2 text-sm font-medium">
                          <input type="checkbox" checked={Boolean(settingsForm.maintenanceMode)} onChange={(e) => setSettingsForm({ ...settingsForm, maintenanceMode: e.target.checked })} />
                          Maintenance Mode
                        </label>
                      </div>
                      <button type="submit" className="btn-primary">Save Settings</button>
                    </form>

                    {sysStatus && (
                      <div className="card p-6">
                        <h3 className="font-display text-lg font-semibold text-brand-900">Integration Status (Read-Only)</h3>
                        <p className="mt-1 text-xs text-stone-muted">API keys and secrets are never exposed to the browser.</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {[
                            { label: 'MongoDB Database', ok: sysStatus.databaseConnected },
                            { label: 'Cloudinary Media', ok: sysStatus.cloudinaryConfigured },
                            { label: 'SMTP Email', ok: sysStatus.smtpConfigured },
                            { label: 'Maps API Key', ok: sysStatus.mapsConfigured },
                          ].map((s) => (
                            <div key={s.label} className="rounded-lg border border-stone-line bg-ivory p-3">
                              <p className="text-xs font-semibold text-stone-muted">{s.label}</p>
                              <p className={`mt-1 text-sm font-bold ${s.ok ? 'text-emerald-700' : 'text-amber-700'}`}>
                                {s.ok ? 'Configured' : 'Not Configured'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* AUDIT LOGS */}
                {activeTab === 'logs' && (
                  logs.length === 0 ? (
                    <EmptyState icon={ShieldAlert} title="No audit logs yet" description="Administrative actions will be recorded here automatically." />
                  ) : (
                    <div className="card overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-stone-line bg-ivory uppercase text-stone-muted">
                          <tr>
                            <th className="p-3">Time</th>
                            <th className="p-3">Actor</th>
                            <th className="p-3">Action</th>
                            <th className="p-3">Details</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-line">
                          {logs.map((l) => (
                            <tr key={l._id}>
                              <td className="p-3 whitespace-nowrap text-stone-muted">{formatDate(l.createdAt)}</td>
                              <td className="p-3 font-medium">{l.actorEmail || 'system'} ({l.actorRole})</td>
                              <td className="p-3 font-mono font-semibold text-brand-900">{l.action}</td>
                              <td className="p-3 text-stone-muted">{l.details}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Add / Edit Property Modal */}
      <Modal
        open={propModal.open}
        onClose={() => setPropModal({ open: false, editingId: null })}
        title={propModal.editingId ? 'Edit Property' : 'Add New Property'}
        size="lg"
      >
        <form onSubmit={saveProperty} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-field">Title *</label>
              <input required value={propForm.title} onChange={(e) => setPropForm({ ...propForm, title: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Listing Type *</label>
              <select value={propForm.listingType} onChange={(e) => setPropForm({ ...propForm, listingType: e.target.value })} className="input-field">
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>
            <div>
              <label className="label-field">Category *</label>
              <select value={propForm.propertyCategory} onChange={(e) => setPropForm({ ...propForm, propertyCategory: e.target.value })} className="input-field">
                {PROPERTY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Price / Rent (₹) *</label>
              <input required type="number" min="0" value={propForm.price} onChange={(e) => setPropForm({ ...propForm, price: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Area</label>
              <div className="flex gap-2">
                <input type="number" min="0" value={propForm.area} onChange={(e) => setPropForm({ ...propForm, area: e.target.value })} className="input-field" />
                <select value={propForm.areaUnit} onChange={(e) => setPropForm({ ...propForm, areaUnit: e.target.value })} className="input-field !w-28">
                  {['sq.yd', 'sq.ft', 'sq.m', 'acre', 'bigha'].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label-field">Locality *</label>
              <input required value={propForm.locality} onChange={(e) => setPropForm({ ...propForm, locality: e.target.value })} placeholder="e.g. Ladhot Road" className="input-field" />
            </div>
            <div>
              <label className="label-field">City *</label>
              <input required value={propForm.city} onChange={(e) => setPropForm({ ...propForm, city: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">State *</label>
              <input required value={propForm.state} onChange={(e) => setPropForm({ ...propForm, state: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Bedrooms</label>
              <input type="number" min="0" value={propForm.bedrooms} onChange={(e) => setPropForm({ ...propForm, bedrooms: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Bathrooms</label>
              <input type="number" min="0" value={propForm.bathrooms} onChange={(e) => setPropForm({ ...propForm, bathrooms: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">Furnishing</label>
              <select value={propForm.furnishingStatus} onChange={(e) => setPropForm({ ...propForm, furnishingStatus: e.target.value })} className="input-field">
                <option value="">Select</option>
                {FURNISHING_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Construction Status</label>
              <select value={propForm.constructionStatus} onChange={(e) => setPropForm({ ...propForm, constructionStatus: e.target.value })} className="input-field">
                <option value="">Select</option>
                {CONSTRUCTION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="label-field">Listing Status</label>
              <select value={propForm.listingStatus} onChange={(e) => setPropForm({ ...propForm, listingStatus: e.target.value })} className="input-field">
                {['published', 'pending', 'draft', 'sold', 'rented', 'archived'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label-field">Description *</label>
              <textarea required rows={3} value={propForm.description} onChange={(e) => setPropForm({ ...propForm, description: e.target.value })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-field">Photos</label>
              <label className="btn-outline w-full cursor-pointer">
                <Upload className="h-4 w-4" /> {uploading ? 'Uploading…' : 'Upload Property Photos'}
                <input type="file" multiple accept="image/*" onChange={handlePropImageUpload} className="hidden" />
              </label>
              {propForm.images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {propForm.images.map((img, i) => (
                    <img key={i} src={img.url} alt="" className="h-14 w-20 rounded border border-stone-line object-cover" />
                  ))}
                </div>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={propForm.featured} onChange={(e) => setPropForm({ ...propForm, featured: e.target.checked })} />
              Feature on Homepage
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={propForm.verificationStatus === 'verified'}
                onChange={(e) => setPropForm({ ...propForm, verificationStatus: e.target.checked ? 'verified' : 'unverified' })}
              />
              Mark as Verified
            </label>
          </div>
          <button disabled={savingProp || uploading} type="submit" className="btn-primary w-full">
            {savingProp ? 'Saving…' : propModal.editingId ? 'Save Changes' : 'Create Property'}
          </button>
        </form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        open={rejectModal.open}
        onClose={() => setRejectModal({ open: false, id: null, reason: '' })}
        title="Reject Listing with Feedback"
      >
        <form onSubmit={handleReject} className="space-y-4">
          <textarea
            required
            rows={4}
            placeholder="Explain what needs correction before approval..."
            value={rejectModal.reason}
            onChange={(e) => setRejectModal({ ...rejectModal, reason: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full !bg-red-700 hover:!bg-red-800">
            Reject & Notify Owner
          </button>
        </form>
      </Modal>
    </>
  );
};
