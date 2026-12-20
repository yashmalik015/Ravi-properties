import { createContext, useContext, useState, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import './index.css';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export const GoogleScriptContext = createContext({
  configured: Boolean(googleClientId),
  loaded: false,
  failed: false,
});

export const useGoogleScriptStatus = () => useContext(GoogleScriptContext);

function Root() {
  const [status, setStatus] = useState({
    configured: Boolean(googleClientId),
    loaded: false,
    failed: false,
  });

  if (!googleClientId) {
    return (
      <GoogleScriptContext.Provider value={status}>
        <App />
      </GoogleScriptContext.Provider>
    );
  }

  return (
    <GoogleScriptContext.Provider value={status}>
      <GoogleOAuthProvider
        clientId={googleClientId}
        onScriptLoadSuccess={() =>
          setStatus({ configured: true, loaded: true, failed: false })
        }
        onScriptLoadError={() =>
          setStatus({ configured: true, loaded: false, failed: true })
        }
      >
        <App />
      </GoogleOAuthProvider>
    </GoogleScriptContext.Provider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
