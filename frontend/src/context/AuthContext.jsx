import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  api,
  getAuthToken,
  isDemoModeActive,
  setAuthToken,
  setDemoModeActive,
} from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(Boolean(getAuthToken()));

  useEffect(() => {
    let active = true;
    const expire = () => {
      setAuthToken('');
      setDemoModeActive(false);
      setUser(null);
    };
    window.addEventListener('kaoyan-buddy-auth-expired', expire);

    if (!getAuthToken()) {
      setBooting(false);
      return () => window.removeEventListener('kaoyan-buddy-auth-expired', expire);
    }

    api.me()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .catch(() => {
        setAuthToken('');
        setDemoModeActive(false);
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setBooting(false);
        }
      });

    return () => {
      active = false;
      window.removeEventListener('kaoyan-buddy-auth-expired', expire);
    };
  }, []);

  const value = useMemo(() => ({
    user,
    booting,
    authenticated: Boolean(user),
    demoActive: isDemoModeActive(),
    async login(payload) {
      setDemoModeActive(false);
      const response = await api.login(payload);
      setAuthToken(response.token);
      setUser(response.user);
      return response.user;
    },
    async register(payload) {
      setDemoModeActive(false);
      const response = await api.register(payload);
      setAuthToken(response.token);
      setUser(response.user);
      return response.user;
    },
    async enterDemoMode() {
      setDemoModeActive(true);
      const response = await api.login({ username: '林序', password: 'demo-user' });
      setAuthToken(response.token);
      setUser(response.user);
      return response.user;
    },
    logout() {
      setAuthToken('');
      setDemoModeActive(false);
      setUser(null);
    },
  }), [user, booting]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
}
