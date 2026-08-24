import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, exchange whatever token is in storage for the current user.
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api('/auth/me')
      .then((data) => {
        setUser(data.user);
        setProfile(data.profile || null);
      })
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      loading,
      setProfile,
      async signIn(path, body) {
        const data = await api(path, { method: 'POST', body, auth: false });
        setToken(data.token);
        setUser(data.user);
        const me = await api('/auth/me');
        setProfile(me.profile || null);
        return data.user;
      },
      signOut() {
        setToken(null);
        setUser(null);
        setProfile(null);
      },
    }),
    [user, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
