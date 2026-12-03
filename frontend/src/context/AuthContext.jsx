import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import authService from '../services/authService';
import { clearStoredAuth, getStoredToken, setStoredAuth, USER_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY) || sessionStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(getStoredToken()));

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const profile = await authService.getMe();
      setUser(profile);
      const persistInLocal = Boolean(localStorage.getItem('clipo_access_token'));
      setStoredAuth(token, profile, persistInLocal);
    } catch {
      clearStoredAuth();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setLoading(false);
    };
    window.addEventListener('clipo:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('clipo:unauthorized', handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const authData = await authService.login(credentials);
    setStoredAuth(authData.accessToken, authData.user, Boolean(credentials.rememberMe));
    setUser(authData.user);
    return authData;
  };

  const register = async (payload) => {
    const authData = await authService.register(payload);
    setStoredAuth(authData.accessToken, authData.user, true);
    setUser(authData.user);
    return authData;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session regardless of server response
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    const token = getStoredToken();
    if (token) {
      const persistInLocal = Boolean(localStorage.getItem('clipo_access_token'));
      setStoredAuth(token, updatedUser, persistInLocal);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user && getStoredToken()),
        login,
        register,
        logout,
        refreshUser,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
