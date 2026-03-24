import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'job_portal_token';
const USER_KEY = 'job_portal_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    const storedUser = localStorage.getItem(USER_KEY);

    if (storedToken && storedUser) {
      try {
        // Restore persisted session so refresh keeps the user logged in.
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (_error) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    }

    setAuthLoading(false);
  }, []);

  const persistAuth = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }, []);

  const login = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/login', payload);
      persistAuth(data.token, data.user);
      return data;
    },
    [persistAuth]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/register', payload);

      if (data.token) {
        persistAuth(data.token, data.user);
      }

      return data;
    },
    [persistAuth]
  );

  const forgotPassword = useCallback(async (payload) => {
    const { data } = await api.post('/auth/forgot-password', payload);
    return data;
  }, []);

  const resetPassword = useCallback(async (payload) => {
    const { data } = await api.post('/auth/reset-password', payload);
    return data;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      authLoading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      forgotPassword,
      resetPassword,
      logout
    }),
    [authLoading, forgotPassword, login, logout, register, resetPassword, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
