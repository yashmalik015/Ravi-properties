import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Logo } from '../../components/common/Logo';
import { SEO } from '../../components/common/SEO';

export const AdminLoginPage = () => {
  const { user, login, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(form.email, form.password);
      if (loggedInUser.role !== 'admin') {
        await logout();
        setError('Access denied. This portal is restricted to administrators only.');
        return;
      }
      toast.success(`Welcome back, ${loggedInUser.name}`);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.userMessage || 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Administrator Sign In — Ravi Properties" />
      <div className="flex min-h-screen items-center justify-center bg-brand-950 px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-8 shadow-elevated">
          <div className="mb-6 flex flex-col items-center">
            <Logo />
            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-gold-400/50 bg-gold-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Portal
            </span>
          </div>

          <h1 className="text-center font-display text-2xl font-bold text-brand-900">
            Administrator Sign In
          </h1>
          <p className="mt-1 text-center text-xs text-stone-muted">
            Authorized Ravi Properties administrators only. All access is logged.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label-field">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@example.com"
                  className="input-field !pl-9"
                />
              </div>
            </div>

            <div>
              <label className="label-field">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter admin password"
                  className="input-field !pl-9"
                />
              </div>
            </div>

            <button disabled={loading} type="submit" className="btn-primary w-full">
              {loading ? 'Verifying…' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <div className="mt-6 border-t border-stone-line pt-4 text-center">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-muted hover:text-brand-900">
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
