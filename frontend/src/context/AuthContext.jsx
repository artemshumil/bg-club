import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me').then((res) => setUser(res.data.user)).catch(() => {
      localStorage.removeItem('token');
    }).finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login: async (email, password) => {
      try {
        const res = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
      } catch (error) {
        const errorMsg = error.response?.data?.error || 'Ошибка входа. Проверьте email и пароль.';
        const status = error.response?.data?.status;
        throw new Error(errorMsg, { cause: status });
      }
    },
    register: async (name, email, password) => {
      try {
        const res = await api.post('/auth/register', { name, email, password });
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
      } catch (error) {
        const errorMsg = error.response?.data?.error || 'Ошибка регистрации. Попробуйте снова.';
        throw new Error(errorMsg);
      }
    },
    logout: () => {
      localStorage.removeItem('token');
      setUser(null);
    },
    updateProfile: async (data) => {
      const res = await api.put('/auth/profile', data);
      setUser(res.data.user);
    },
    changePassword: async (currentPassword, newPassword) => {
      try {
        await api.put('/auth/password', { currentPassword, newPassword });
      } catch (error) {
        const errorMsg = error.response?.data?.error || 'Ошибка смены пароля.';
        throw new Error(errorMsg);
      }
    },
    updateNotificationSettings: async (settings) => {
      const res = await api.put('/notifications/settings', settings);
      setUser((prev) => ({ ...prev, notification_preferences: res.data }));
      return res.data;
    },
    testNotification: async () => {
      try {
        const res = await api.post('/notifications/test');
        return res.data;
      } catch (error) {
        const errorMsg = error.response?.data?.error || 'Ошибка отправки уведомления.';
        throw new Error(errorMsg);
      }
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


