import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { SEO } from '../../components/common/SEO';

export const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const toast = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      toast.success('Password updated. Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO title="Set New Password — Ravi Properties" />
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md p-8">
          <h1 className="font-display text-2xl font-bold text-brand-900">Set new password</h1>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              required
              minLength={6}
              type="password"
              placeholder="New password (min. 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
            />
            <button disabled={loading || !token} type="submit" className="btn-primary w-full">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
          {!token && (
            <p className="mt-3 text-xs text-red-700">Missing reset token. Request a new link.</p>
          )}
          <p className="mt-5 text-center text-sm">
            <Link to="/login" className="font-semibold text-brand-900 hover:underline">Back to Sign In</Link>
          </p>
        </div>
      </div>
    </>
  );
};
