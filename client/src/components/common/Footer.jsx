import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { useSettings } from '../../contexts/SettingsContext';
import { getWhatsAppUrl } from '../../utils/format';

export const Footer = () => {
  const { settings } = useSettings();
  const c = settings.contact || {};

  return (
    <footer className="bg-brand-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo light />
            <p className="text-sm leading-relaxed text-stone-300/80">{settings.tagline}</p>
            <a
              href={getWhatsAppUrl(c.whatsapp, 'Hello Ravi Properties, I would like assistance finding a property.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-4 py-2 text-xs font-semibold text-brand-950 transition hover:bg-gold-400"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/buy" className="hover:text-white">Buy Properties</Link></li>
              <li><Link to="/rent" className="hover:text-white">Rental Properties</Link></li>
              <li><Link to="/buy?category=Villa" className="hover:text-white">Luxury Villas</Link></li>
              <li><Link to="/rent?category=Office%20Space" className="hover:text-white">Commercial Offices</Link></li>
              <li><Link to="/buy?category=Plot%2FLand" className="hover:text-white">Plots & Land</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/about" className="hover:text-white">About Ravi Properties</Link></li>
              <li><Link to="/agents" className="hover:text-white">Our Advisors</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/register?role=owner" className="hover:text-white">List Your Property</Link></li>
              <li><Link to="/login" className="hover:text-white">Client Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
              Contact
            </h4>
            <ul className="space-y-3 text-sm">
              {c.phone && (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <a href={`tel:${c.phone}`} className="hover:text-white">{c.phone}</a>
                </li>
              )}
              {c.email && (
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <a href={`mailto:${c.email}`} className="hover:text-white">{c.email}</a>
                </li>
              )}
              {c.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span>{c.address}</span>
                </li>
              )}
              {c.officeHours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                  <span>{c.officeHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stone-400 sm:flex-row">
          <p>{settings.footerText}</p>
          <p className="text-stone-400/80">Verified Listings • Transparent Advisory</p>
        </div>
      </div>
    </footer>
  );
};
