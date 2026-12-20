import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { getWhatsAppUrl } from '../../utils/format';
import { SEO } from '../../components/common/SEO';

export const ContactPage = () => {
  const { settings } = useSettings();
  const toast = useToast();
  const c = settings.contact || {};
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/inquiries', { ...form, type: 'general' });
      toast.success('Thank you! Your inquiry has been received.');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SEO title={`Contact — ${settings.siteName}`} />
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Get in Touch</p>
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-900">Contact Ravi Properties</h1>
        <p className="mt-2 max-w-xl text-sm text-stone-muted">
          Have a question about buying, renting, or listing a property? Our advisors respond promptly.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {[
              { icon: Phone, label: 'Phone', value: c.phone, href: `tel:${c.phone}` },
              { icon: Mail, label: 'Email', value: c.email, href: `mailto:${c.email}` },
              { icon: MapPin, label: 'Office Address', value: c.address },
              { icon: Clock, label: 'Working Hours', value: c.officeHours },
            ]
              .filter((i) => i.value)
              .map((item) => (
                <div key={item.label} className="card flex items-start gap-4 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-900">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-muted">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="mt-0.5 block text-sm font-semibold text-brand-900 hover:underline">
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-medium text-stone-ink">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            <a
              href={getWhatsAppUrl(c.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="btn-gold w-full"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </div>

          <form onSubmit={handleSubmit} className="card space-y-4 p-8 lg:col-span-3">
            <h2 className="font-display text-2xl font-semibold text-brand-900">Send us a message</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-field">Full Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-field">Phone Number</label>
                <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" />
              </div>
            </div>
            <div>
              <label className="label-field">Email Address</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-field">How can we help?</label>
              <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="input-field" />
            </div>
            <button disabled={saving} type="submit" className="btn-primary w-full sm:w-auto">
              {saving ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};
