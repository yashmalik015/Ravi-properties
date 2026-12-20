export const PROPERTY_CATEGORIES = [
  'Residential',
  'Commercial',
  'Apartment/Flat',
  'Independent House',
  'Villa',
  'Plot/Land',
  'Office Space',
  'Shop/Showroom',
  'Agricultural Land',
  'PG/Accommodation',
  'Other',
];

export const FURNISHING_OPTIONS = ['Unfurnished', 'Semi-Furnished', 'Fully Furnished'];
export const CONSTRUCTION_OPTIONS = ['Ready to Move', 'Under Construction', 'New Launch'];
export const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Follow-up',
  'Site Visit Scheduled',
  'Interested',
  'Closed',
  'Rejected',
];
export const VISIT_STATUSES = ['Pending', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled', 'Rejected'];

export const COMMON_AMENITIES = [
  '24/7 Security',
  'Power Backup',
  'Clubhouse',
  'Swimming Pool',
  'Gymnasium',
  'Lift',
  'Parking',
  'EV Charging',
  'Private Garden',
  'Central AC',
  'Modular Kitchen',
  'High-Speed WiFi Ready',
  'CCTV Surveillance',
  'Fire Safety',
  'Park Facing',
  'Kids Play Area',
];

export const formatCurrency = (amount, listingType = 'sale', compact = false) => {
  if (amount === undefined || amount === null || Number.isNaN(Number(amount))) return 'Price on Request';
  const n = Number(amount);
  if (listingType === 'rent') {
    return `₹${n.toLocaleString('en-IN')}`;
  }
  if (compact || n >= 10000000) {
    if (n >= 10000000) {
      const cr = n / 10000000;
      return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
    }
    if (n >= 100000) {
      const lac = n / 100000;
      return `₹${lac % 1 === 0 ? lac.toFixed(0) : lac.toFixed(2)} L`;
    }
  }
  return `₹${n.toLocaleString('en-IN')}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const getPrimaryImage = (property) => {
  const imgs = property?.images || [];
  const primary = imgs.find((i) => i.isPrimary) || imgs[0];
  return primary?.url || '';
};

export const getWhatsAppUrl = (number, text) => {
  const clean = String(number || '917870622222').replace(/[^\d]/g, '');
  const withCountry = clean.length === 10 ? `91${clean}` : clean;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(text || 'Hello Ravi Properties, I would like to inquire about a property.')}`;
};

export const roleHomePath = (role) => {
  if (role === 'admin') return '/admin';
  if (role === 'owner' || role === 'agent') return '/owner';
  return '/dashboard';
};
