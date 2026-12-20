import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Logo } from '../../components/common/Logo';
import { GoogleSignInButton } from '../../components/common/GoogleSignInButton';
import { roleHomePath } from '../../utils/format';
import { SEO } from '../../components/common/SEO';

export const RegisterPage = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = ['buyer', 'tenant', 'owner', 'agent'].includes(params.get('role')) ? params.get('role') : 'buyer';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: initialRole,
    city: '',
    companyName: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast.success('Account created successfully!');
      navigate(roleHomePath(user.role), { replace: true });
    } catch (err) {
      toast.error(err.userMessage || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Create Account — Ravi Properties" />
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
        <div className="card w-full max-w-lg p-8">
          <div className="mb-6 flex justify-center">
            <Logo />
          </div>
          <h1 className="text-center font-display text-2xl font-bold text-brand-900">Create your account</h1>
          <p className="mt-1 text-center text-sm text-stone-muted">
            Join buyers, tenants, property owners, and advisors on Ravi Properties.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-field">I am registering as</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { key: 'buyer', label: 'Buyer' },
                  { key: 'tenant', label: 'Tenant' },
                  { key: 'owner', label: 'Owner' },
                  { key: 'agent', label: 'Agent' },
                ].map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.key })}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      form.role === r.key
                        ? 'border-brand-900 bg-brand-900 text-white'
                        : 'border-stone-line bg-white text-stone-ink hover:border-brand-700'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-field">Password</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 6 characters"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">City (Optional)</label>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" />
              </div>
            </div>

            {(form.role === 'agent' || form.role === 'owner') && (
              <div>
                <label className="label-field">Company / Agency Name (Optional)</label>
                <input
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="input-field"
                />
              </div>
            )}

            <button disabled={loading} type="submit" className="btn-primary w-full">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-4">
            <GoogleSignInButton
              text="continue_with"
              onSuccess={(user) => navigate(roleHomePath(user.role), { replace: true })}
            />
          </div>

          <p className="mt-6 text-center text-sm text-stone-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-900 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};
