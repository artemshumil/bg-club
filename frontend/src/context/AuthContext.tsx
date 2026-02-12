import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import api from '../api/client';
import type { User, AuthContextValue, UpdateProfileData, UpdateNotificationSettingsData, NotificationPreferences } from '../types';

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await api.get<{ user: User }>('/auth/me');
        setUser(res.data.user);
      } catch (_error) {
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      loading,
      login: async (email: string, password: string) => {
        try {
          const res = await api.post<{ user: User; token: string }>('/auth/login', { email, password });
          localStorage.setItem('token', res.data.token);
          setUser(res.data.user);
        } catch (error) {
          const errorMsg = (error as any).response?.data?.error || 'Ошибка входа. Проверьте email и пароль.';
          const status = (error as any).response?.data?.status;
          throw new Error(errorMsg, { cause: status });
        }
      },
      register: async (name: string, email: string, password: string) => {
        try {
          const res = await api.post<{ user: User; token: string }>('/auth/register', { name, email, password });
          localStorage.setItem('token', res.data.token);
          setUser(res.data.user);
        } catch (error) {
          const errorMsg = (error as any).response?.data?.error || 'Ошибка регистрации. Попробуйте снова.';
          throw new Error(errorMsg);
        }
      },
      logout: () => {
        localStorage.removeItem('token');
        setUser(null);
      },
      updateProfile: async (data: UpdateProfileData) => {
        const res = await api.put<{ user: User }>('/auth/profile', data);
        setUser(res.data.user);
      },
      changePassword: async (currentPassword: string, newPassword: string) => {
        try {
          await api.put('/auth/password', { currentPassword, newPassword });
        } catch (error) {
          const errorMsg = (error as any).response?.data?.error || 'Ошибка смены пароля.';
          throw new Error(errorMsg);
        }
      },
      updateNotificationSettings: async (settings: UpdateNotificationSettingsData) => {
        const res = await api.put<NotificationPreferences>('/notifications/settings', settings);
        setUser((prev) => (prev ? { ...prev, notification_preferences: res.data } : prev));
        return res.data;
      },
      testNotification: async () => {
        try {
          const res = await api.post<{ success: boolean; message?: string }>('/notifications/test');
          return res.data;
        } catch (error) {
          const errorMsg = (error as any).response?.data?.error || 'Ошибка отправки уведомления.';
          throw new Error(errorMsg);
        }
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
