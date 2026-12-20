import mongoose from 'mongoose';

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

export const LISTING_STATUSES = [
  'draft',
  'submitted',
  'pending',
  'approved',
  'published',
  'rejected',
  'sold',
  'rented',
  'archived',
];

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    caption: { type: String, default: '' },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const propertySchema = new mongoose.Schema(
  {
    propertyCode: { type: String, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    listingType: { type: String, enum: ['sale', 'rent'], required: true, index: true },
    propertyCategory: { type: String, enum: PROPERTY_CATEGORIES, required: true, index: true },
    propertyType: { type: String, trim: true, default: '' },

    // Pricing
    price: { type: Number, required: true, min: 0, index: true },
    priceNegotiable: { type: Boolean, default: false },
    rentFrequency: { type: String, enum: ['monthly', 'quarterly', 'yearly', ''], default: '' },
    securityDeposit: { type: Number, min: 0 },
    maintenanceCharges: { type: Number, min: 0 },

    // Area & specs
    area: { type: Number, min: 0, index: true },
    areaUnit: { type: String, enum: ['sq.ft', 'sq.yd', 'sq.m', 'acre', 'hectare', 'bigha'], default: 'sq.ft' },
    bedrooms: { type: Number, min: 0, index: true },
    bathrooms: { type: Number, min: 0, index: true },
    balconies: { type: Number, min: 0 },
    furnishingStatus: {
      type: String,
      enum: ['Unfurnished', 'Semi-Furnished', 'Fully Furnished', ''],
      default: '',
      index: true,
    },
    floorNumber: { type: Number },
    totalFloors: { type: Number },
    parking: { type: String, trim: true, default: '' },
    constructionStatus: {
      type: String,
      enum: ['Ready to Move', 'Under Construction', 'New Launch', ''],
      default: '',
      index: true,
    },
    propertyAge: { type: String, trim: true, default: '' },
    preferredTenants: { type: String, trim: true, default: '' },
    minLeaseDuration: { type: String, trim: true, default: '' },
    petPolicy: { type: String, trim: true, default: '' },
    amenities: [{ type: String, trim: true }],

    // Media
    images: { type: [mediaSchema], default: [] },
    videos: { type: [mediaSchema], default: [] },

    // Ownership & assignment
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedAgent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },

    // Location
    address: { type: String, trim: true, default: '' },
    locality: { type: String, trim: true, required: true, index: true },
    city: { type: String, trim: true, required: true, index: true },
    state: { type: String, trim: true, required: true, index: true },
    pinCode: { type: String, trim: true, default: '', index: true },
    geoCoordinates: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },

    // Compliance & status
    reraNumber: { type: String, trim: true, default: '' },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified'],
      default: 'unverified',
      index: true,
    },
    listingStatus: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'pending',
      index: true,
    },
    rejectionReason: { type: String, trim: true, default: '' },
    adminNotes: { type: String, trim: true, default: '' },
    featured: { type: Boolean, default: false, index: true },
    availableFrom: { type: Date },
    viewsCount: { type: Number, default: 0 },
    inquiriesCount: { type: Number, default: 0 },
    wishlistCount: { type: Number, default: 0 },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

propertySchema.index({
  title: 'text',
  description: 'text',
  locality: 'text',
  city: 'text',
  state: 'text',
  address: 'text',
  pinCode: 'text',
});
propertySchema.index({ listingType: 1, listingStatus: 1, price: 1 });
propertySchema.index({ city: 1, locality: 1, propertyCategory: 1 });

propertySchema.pre('validate', function (next) {
  if (!this.propertyCode) {
    const rand = Math.floor(100000 + Math.random() * 900000);
    this.propertyCode = `RP-${rand}`;
  }
  if (this.listingType === 'rent' && !this.rentFrequency) {
    this.rentFrequency = 'monthly';
  }
  next();
});

export const Property = mongoose.model('Property', propertySchema);
