import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const GoogleSignInButton = ({ onSuccess, text = 'continue_with' }) => {
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [scriptFailed, setScriptFailed] = useState(false);

  // Detect if Google Identity Services script was blocked (e.g. ad blocker / network)
  useEffect(() => {
    if (!clientId) return;
    const timer = setTimeout(() => {
      if (!window.google?.accounts?.id) {
        setScriptFailed(true);
      }
    }, 6000);
    return () => clearTimeout(timer);
  }, [clientId]);

  if (!clientId) {
    return (
      <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
        Google Sign-In is not configured (<code>VITE_GOOGLE_CLIENT_ID</code> missing).
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-stone-line" />
        <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-stone-muted">
          or
        </span>
        <div className="flex-grow border-t border-stone-line" />
      </div>

      {scriptFailed && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Google Sign-In library failed to load. Disable ad blockers or tracking protection for this site and reload.
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="relative flex min-h-[44px] w-full flex-col items-center justify-center overflow-hidden">
        {submitting ? (
          <div className="inline-flex items-center gap-2 rounded-lg border border-stone-line bg-ivory px-4 py-2.5 text-sm font-medium text-brand-900">
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in with Google…
          </div>
        ) : (
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              if (submitting) return;
              setError('');
              if (!credentialResponse?.credential) {
                const msg = 'Google did not return a valid ID token. Please try again.';
                setError(msg);
                toast.error(msg);
                return;
              }
              setSubmitting(true);
              try {
                const user = await loginWithGoogle(credentialResponse.credential);
                toast.success(`Welcome, ${user.name}!`);
                onSuccess?.(user);
              } catch (err) {
                const msg =
                  err.userMessage ||
                  'Google sign-in failed while verifying with the server. Please try again.';
                setError(msg);
                toast.error(msg);
              } finally {
                setSubmitting(false);
              }
            }}
            onError={() => {
              const msg =
                'Google sign-in was cancelled or blocked. If the popup did not open, allow popups for this site and retry.';
              setError(msg);
              toast.error(msg);
            }}
            theme="outline"
            size="large"
            shape="rectangular"
            text={text}
            ux_mode="popup"
            width="360"
          />
        )}
      </div>
    </div>
  );
};
