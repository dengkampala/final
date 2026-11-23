import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY, ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we've checked the token

  const saveAuth = useCallback((userData, accessToken, refreshToken) => {
    localStorage.setItem(TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
    setUser(userData);
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  // On mount, validate stored token by calling /auth/me
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      setLoading(false);
      return;
    }

    // Token exists — verify it with the server
    authService.getMe()
      .then(({ data }) => {
        const freshUser = data.data.user;
        setUser(freshUser);
        localStorage.setItem(USER_KEY, JSON.stringify(freshUser));
      })
      .catch((err) => {
        // Any error (expired token, server down, etc.) — clear and go to login
        clearAuth();
      })
      .finally(() => {
        setLoading(false);
      });
  }, [clearAuth]);

  const login = async (email, password) => {
    const { data } = await authService.login({ email, password });
    saveAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
    return data.data.user;
  };

  const logout = async () => {
    try { await authService.logout(); } catch { /* ignore network errors on logout */ }
    clearAuth();
  };

  const isAdmin = user?.role === ROLES.ADMIN;
  const isStudent = user?.role === ROLES.STUDENT;

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin, isStudent, saveAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
