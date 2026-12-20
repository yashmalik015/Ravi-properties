import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const defaultSettings = {
  siteName: 'Ravi Properties',
  tagline: 'Verified Homes, Commercial Spaces & Land in Rohtak & Beyond',
  logoUrl: '',
  faviconUrl: '',
  brandPrimaryColor: '#133026',
  brandAccentColor: '#c49a52',
  currency: 'INR',
  defaultAreaUnit: 'sq.yd',
  maintenanceMode: false,
  heroTitle: 'Find a home worth calling yours.',
  heroSubtitle:
    'Verified residential, commercial, and land opportunities curated by local advisors who know every street.',
  heroImageUrl: '',
  enablePGCategory: true,
  aboutTitle: 'Building Trust in Every Square Foot',
  aboutContent:
    'Ravi Properties connects buyers, tenants, owners, and property advisors on one transparent platform.',
  contact: {
    phone: '+91 78706 22222',
    secondaryPhone: '',
    email: '',
    whatsapp: '917870622222',
    address: 'Ladhot Road, Rohtak, Haryana, India',
    officeHours: 'Mon – Sat, 9:30 AM – 7:00 PM IST',
  },
  socialLinks: {},
  footerText: '© Ravi Properties. All rights reserved. Ladhot Road, Rohtak, Haryana, India.',
  seo: {
    metaTitle: 'Ravi Properties — Verified Homes, Rentals & Commercial Real Estate in Rohtak',
    metaDescription:
      'Discover verified apartments, villas, independent houses, plots, and commercial spaces for sale and rent with Ravi Properties, Ladhot Road, Rohtak.',
  },
};

const SettingsContext = createContext({ settings: defaultSettings, refreshSettings: () => {} });

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get('/cms/settings');
      if (res.data?.data) {
        setSettings((prev) => ({
          ...prev,
          ...res.data.data,
          contact: { ...prev.contact, ...(res.data.data.contact || {}) },
          seo: { ...prev.seo, ...(res.data.data.seo || {}) },
        }));
      }
    } catch {
      // Retain default settings if backend is unavailable
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
