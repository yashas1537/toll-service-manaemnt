import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, RegisterData } from '@/types';
import { authApi } from '@/services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isOperator: boolean;
  isUser: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('tollUser');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('tollUser');
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials) => {
    const res = await authApi.login(credentials);
    setUser(res.user);
    localStorage.setItem('tollUser', JSON.stringify(res.user));
    localStorage.setItem('tollToken', res.token);
  };

  const register = async (data: RegisterData) => {
    const res = await authApi.register(data);
    setUser(res.user);
    localStorage.setItem('tollUser', JSON.stringify(res.user));
    localStorage.setItem('tollToken', res.token);
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    localStorage.removeItem('tollUser');
    localStorage.removeItem('tollToken');
  };

  const isAdmin = user?.role === 'admin';
  const isOperator = user?.role === 'operator';
  const isUser = user?.role === 'user';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isOperator, isUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
