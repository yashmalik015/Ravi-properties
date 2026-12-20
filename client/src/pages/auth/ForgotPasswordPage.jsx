import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { SEO } from '../../components/common/SEO';

export const ForgotPasswordPage = () => {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setResult(res.data);
      toast.success('Reset instructions processed.');
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Forgot Password — Ravi Properties" />
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md p-8">
          <h1 className="font-display text-2xl font-bold text-brand-900">Reset your password</h1>
          <p className="mt-1 text-sm text-stone-muted">
            Enter your account email and we will send a secure password reset link.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              required
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
            />
            <button disabled={loading} type="submit" className="btn-primary w-full">
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
          {result && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <p>{result.message}</p>
              {result.data?.devResetUrl && (
                <a href={result.data.devResetUrl} className="mt-2 block font-semibold underline break-all">
                  Dev reset link: {result.data.devResetUrl}
                </a>
              )}
            </div>
          )}
          <p className="mt-5 text-center text-sm">
            <Link to="/login" className="font-semibold text-brand-900 hover:underline">Back to Sign In</Link>
          </p>
        </div>
      </div>
    </>
  );
};
