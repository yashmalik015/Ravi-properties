import { ShieldCheck, Users, Building2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '../../contexts/SettingsContext';
import { SEO } from '../../components/common/SEO';

export const AboutPage = () => {
  const { settings } = useSettings();
  return (
    <>
      <SEO title={`About — ${settings.siteName}`} />
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">About Us</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-brand-900 sm:text-5xl">
          {settings.aboutTitle}
        </h1>
        <p className="mt-6 whitespace-pre-line text-base leading-8 text-stone-ink">
          {settings.aboutContent}
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Verified Quality', text: 'Admin moderation ensures listings carry accurate photos, specs, and pricing.' },
            { icon: Users, title: 'Human Advisory', text: 'Real local advisors guide site visits, negotiations, and documentation.' },
            { icon: Building2, title: 'All Asset Classes', text: 'Apartments, villas, builder floors, plots, retail showrooms, and offices.' },
          ].map((item) => (
            <div key={item.title} className="card p-6">
              <item.icon className="h-7 w-7 text-gold-600" />
              <h2 className="mt-4 font-display text-xl font-semibold text-brand-900">{item.title}</h2>
              <p className="mt-2 text-sm text-stone-muted">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-brand-900 p-8 text-white">
          <h2 className="font-display text-2xl font-semibold">Our Commitments</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              'No hidden fees or misleading listing prices',
              'Clear lease, deposit, and maintenance disclosures',
              'Respect for buyer and tenant privacy',
              'Direct communication with verified owners and agents',
            ].map((c) => (
              <p key={c} className="flex items-center gap-2 text-sm text-stone-200">
                <CheckCircle2 className="h-4 w-4 text-gold-400" /> {c}
              </p>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/buy" className="btn-gold">Explore Properties</Link>
            <Link to="/contact" className="btn-outline !border-white/30 !bg-transparent !text-white">Contact Team</Link>
          </div>
        </div>
      </div>
    </>
  );
};
