import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/login`, { username, password });
      const { access_token, username: user } = response.data;
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify({ username }));
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      setUser({ username });
      
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.error || '登录失败' };
    }
  }, []);

  const register = useCallback(async (username, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/register`, { username, password });
      const { access_token, username: user } = response.data;
      
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify({ username }));
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      setUser({ username });
      
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.error || '注册失败' };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  }, []);

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
