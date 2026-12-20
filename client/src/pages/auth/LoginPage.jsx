import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { Logo } from '../../components/common/Logo';
import { GoogleSignInButton } from '../../components/common/GoogleSignInButton';
import { roleHomePath } from '../../utils/format';
import { SEO } from '../../components/common/SEO';

export const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      const next = location.state?.from || roleHomePath(user.role);
      navigate(next, { replace: true });
    } catch (err) {
      toast.error(err.userMessage || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Sign In — Ravi Properties" />
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md p-8">
          <div className="mb-6 flex justify-center">
            <Logo />
          </div>
          <h1 className="text-center font-display text-2xl font-bold text-brand-900">Sign in to your account</h1>
          <p className="mt-1 text-center text-sm text-stone-muted">
            Access saved properties, inquiries, listings, and dashboards.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="label-field">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
                <input
                  id="login-email"
                  name="email"
                  autoComplete="email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-field !pl-9"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold uppercase tracking-wide text-stone-muted">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-gold-700 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-muted" />
                <input
                  id="login-password"
                  name="password"
                  autoComplete="current-password"
                  required
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                  className="input-field !pl-9"
                />
              </div>
            </div>

            <button disabled={loading} type="submit" className="btn-primary w-full">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4">
            <GoogleSignInButton
              text="continue_with"
              onSuccess={(user) => {
                const next = location.state?.from || roleHomePath(user.role);
                navigate(next, { replace: true });
              }}
            />
          </div>

          <p className="mt-6 text-center text-sm text-stone-muted">
            New to Ravi Properties?{' '}
            <Link to="/register" className="font-semibold text-brand-900 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};
