import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest, getAdminToken, setAdminToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    const token = getAdminToken();
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest('/api/auth/me', { auth: true });
      setAdmin(data.admin);
    } catch {
      setAdminToken('');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (username, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    setAdminToken(data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = () => {
    setAdminToken('');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
