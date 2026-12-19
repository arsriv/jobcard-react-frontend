import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password, loginType = 'user') => {
    let response;
    switch (loginType) {
      case 'admin':
        response = await authAPI.adminLogin({ email, password });
        break;
      case 'officer':
        response = await authAPI.officerLogin({ email, password });
        break;
      default:
        response = await authAPI.login({ email, password });
    }

    const { data } = response;
    if (data.success) {
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.data));
      setUser(data.data);
    }
    return data;
  };

  const signup = async (signupData, signupType = 'user', key) => {
    let response;
    const creatingAccount = user?.role === 'ADMIN' && signupType !== 'user';
    if (signupType === 'admin') {
      response = await authAPI.adminSignup(signupData, key);
    } else if (signupType === 'officer') {
      response = await authAPI.officerSignup(signupData, key);
    } else {
      response = await authAPI.signup(signupData);
    }

    const { data } = response;
    if (data.success && !creatingAccount) {
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.data));
      setUser(data.data);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isOfficer: user?.role === 'OFFICER',
    isUser: user?.role === 'USER'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
