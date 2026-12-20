import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { roleHomePath } from '../../utils/format';
import { SEO } from '../../components/common/SEO';

export const UnauthorizedPage = () => {
  const { user } = useAuth();
  return (
    <>
      <SEO title="Access Denied — Ravi Properties" />
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl font-bold text-brand-900">Access Denied</h1>
        <p className="mt-2 max-w-md text-sm text-stone-muted">
          You do not have administrator permissions to view this page. Permissions are strictly enforced on the server.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {user && (
            <Link to={roleHomePath(user.role)} className="btn-primary">
              Go to My Dashboard
            </Link>
          )}
          <Link to="/" className="btn-outline">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </div>
    </>
  );
};
