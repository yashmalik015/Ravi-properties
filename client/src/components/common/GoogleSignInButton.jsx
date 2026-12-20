import { GoogleLogin } from '@react-oauth/google';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const GoogleSignInButton = ({ onSuccess, text = 'continue_with' }) => {
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-stone-line" />
        <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-stone-muted">
          or
        </span>
        <div className="flex-grow border-t border-stone-line" />
      </div>
      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              if (!credentialResponse?.credential) {
                toast.error('Google did not return a valid credential.');
                return;
              }
              const user = await loginWithGoogle(credentialResponse.credential);
              toast.success(`Welcome, ${user.name}!`);
              onSuccess?.(user);
            } catch (err) {
              toast.error(err.userMessage || 'Google sign-in failed. Please try again.');
            }
          }}
          onError={() => {
            toast.error('Google sign-in was cancelled or failed.');
          }}
          theme="outline"
          size="large"
          shape="rectangular"
          text={text}
          width="360"
        />
      </div>
    </div>
  );
};
