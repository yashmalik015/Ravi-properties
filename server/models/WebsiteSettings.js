import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    subtitle: { type: String, trim: true, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    ctaText: { type: String, trim: true, default: 'Explore Properties' },
    ctaLink: { type: String, trim: true, default: '/buy' },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const websiteSettingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'Ravi Properties' },
    tagline: { type: String, default: 'Verified Homes, Commercial Spaces & Land in Rohtak & Beyond' },
    logoUrl: { type: String, default: '' },
    faviconUrl: { type: String, default: '' },
    brandPrimaryColor: { type: String, default: '#133026' },
    brandAccentColor: { type: String, default: '#c49a52' },
    currency: { type: String, default: 'INR' },
    defaultAreaUnit: { type: String, default: 'sq.yd' },
    maintenanceMode: { type: Boolean, default: false },
    heroTitle: { type: String, default: 'Find a home worth calling yours.' },
    heroSubtitle: {
      type: String,
      default: 'Verified residential, commercial, and land opportunities curated by local advisors who know every street.',
    },
    heroImageUrl: { type: String, default: '' },
    banners: { type: [bannerSchema], default: [] },
    enablePGCategory: { type: Boolean, default: true },
    aboutTitle: { type: String, default: 'Building Trust in Every Square Foot' },
    aboutContent: {
      type: String,
      default:
        'Ravi Properties connects buyers, tenants, owners, and property advisors on one transparent platform. Every listing is reviewed for accuracy before going live so you can browse, compare, and schedule site visits with confidence.',
    },
    contact: {
      phone: { type: String, default: '+91 78706 22222' },
      secondaryPhone: { type: String, default: '' },
      email: { type: String, default: '' },
      whatsapp: { type: String, default: '917870622222' },
      address: { type: String, default: 'Ladhot Road, Rohtak, Haryana, India' },
      officeHours: { type: String, default: 'Mon – Sat, 9:30 AM – 7:00 PM IST' },
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      youtube: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    footerText: {
      type: String,
      default: '© Ravi Properties. All rights reserved. Ladhot Road, Rohtak, Haryana, India.',
    },
    seo: {
      metaTitle: { type: String, default: 'Ravi Properties — Verified Homes, Rentals & Commercial Real Estate in Rohtak' },
      metaDescription: {
        type: String,
        default: 'Discover verified apartments, villas, independent houses, plots, and commercial spaces for sale and rent with Ravi Properties, Ladhot Road, Rohtak.',
      },
      ogImageUrl: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

export const WebsiteSettings = mongoose.model('WebsiteSettings', websiteSettingsSchema);
