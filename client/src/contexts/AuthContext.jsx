import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [agentProfile, setAgentProfile] = useState(null);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlistIds = useCallback(async () => {
    try {
      const res = await api.get('/wishlist');
      setWishlistIds((res.data?.data || []).map((w) => w.property?._id).filter(Boolean));
    } catch {
      setWishlistIds([]);
    }
  }, []);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('rp_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.data.user);
      setAgentProfile(res.data.data.agentProfile || null);
      await fetchWishlistIds();
    } catch {
      localStorage.removeItem('rp_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [fetchWishlistIds]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('rp_token', res.data.data.token);
    setUser(res.data.data.user);
    await fetchWishlistIds();
    return res.data.data.user;
  };

  const loginWithGoogle = async (credential) => {
    const res = await api.post('/auth/google', { credential });
    localStorage.setItem('rp_token', res.data.data.token);
    setUser(res.data.data.user);
    await fetchWishlistIds();
    return res.data.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('rp_token', res.data.data.token);
    setUser(res.data.data.user);
    setWishlistIds([]);
    return res.data.data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('rp_token');
    setUser(null);
    setAgentProfile(null);
    setWishlistIds([]);
  };

  const toggleWishlist = async (propertyId) => {
    if (!user) return { requiresAuth: true };
    const exists = wishlistIds.includes(propertyId);
    if (exists) {
      await api.delete(`/wishlist/${propertyId}`);
      setWishlistIds((prev) => prev.filter((id) => id !== propertyId));
      return { saved: false };
    }
    await api.post(`/wishlist/${propertyId}`);
    setWishlistIds((prev) => [...prev, propertyId]);
    return { saved: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        agentProfile,
        wishlistIds,
        loading,
        login,
        loginWithGoogle,
        register,
        logout,
        refreshUser: loadUser,
        toggleWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
