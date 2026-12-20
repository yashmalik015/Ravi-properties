import { useEffect, useState } from 'react';
import { Phone, Mail, ShieldCheck, Star, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { EmptyState } from '../../components/common/EmptyState';
import { SEO } from '../../components/common/SEO';

export const AgentsPage = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/cms/agents')
      .then((res) => setAgents(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEO title="Our Property Advisors — Ravi Properties" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">Advisory Team</p>
        <h1 className="mt-1 font-display text-4xl font-bold text-brand-900">Meet Our Property Advisors</h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-muted">
          Experienced, verified consultants ready to guide your purchase, sale, or commercial lease.
        </p>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-stone-200" />)}
          </div>
        ) : agents.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No advisors listed yet"
              description="Verified property advisors will appear here once registered and approved by Ravi Properties."
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((a) => (
              <div key={a._id} className="card flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-900 text-xl font-bold text-gold-400">
                      {a.user?.name?.[0]?.toUpperCase()}
                    </div>
                    {a.rating > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-semibold text-gold-700">
                        <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" /> {a.rating}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 font-display text-xl font-semibold text-brand-900">{a.user?.name}</h2>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gold-700">{a.designation}</p>
                  {a.user?.bio && <p className="mt-3 text-sm text-stone-muted">{a.user.bio}</p>}
                  {a.reraLicense && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                      <ShieldCheck className="h-4 w-4" /> RERA: {a.reraLicense}
                    </p>
                  )}
                  {a.serviceAreas?.length > 0 && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-stone-muted">
                      <MapPin className="h-3.5 w-3.5 text-gold-600" /> {a.serviceAreas.join(', ')}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-stone-line pt-4">
                  <a href={`tel:${a.user?.phone}`} className="btn-primary flex-1 !py-2 !text-xs">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                  <a href={`mailto:${a.user?.email}`} className="btn-outline flex-1 !py-2 !text-xs">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
