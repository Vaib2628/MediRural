import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient, { ENDPOINTS } from '../config/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isSupplier, setIsSupplier] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Check auth status when component mounts
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const setAuthUserState = (userData, authToken) => {
    if (authToken) {
      localStorage.setItem('token', authToken);
      setToken(authToken);
    }
    setIsAuthenticated(true);
    setUser(userData);
    setIsAdmin(userData?.role === 'admin');
    setIsSupplier(userData?.role === 'supplier');
  };

  const clearAuthState = () => {
    localStorage.removeItem('token');
    setToken(null);
    setIsAuthenticated(false);
    setUser(null);
    setIsAdmin(false);
    setIsSupplier(false);
  };

  const checkAuthStatus = async () => {
    try {
      const storedToken = localStorage.getItem('token');
      setToken(storedToken);
      if (!storedToken) {
        clearAuthState();
        return;
      }
      
      const response = await apiClient.get(ENDPOINTS.PROFILE);
      
      if (response.data.success) {
        setAuthUserState(response.data.user, storedToken);
      } else {
        clearAuthState();
      }
    } catch (error) {
      console.error('Auth check error:', error.response?.status, error.response?.data);
      clearAuthState();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Authenticate with Google backend JWT token & user data.
   */
  const loginWithGoogle = async (authToken, initialUserData = null) => {
    try {
      localStorage.setItem('token', authToken);
      setToken(authToken);
      setIsAuthenticated(true);

      if (initialUserData) {
        setAuthUserState(initialUserData, authToken);
      }

      // Fetch fresh profile from backend
      try {
        const response = await apiClient.get(ENDPOINTS.PROFILE);
        if (response.data.success) {
          setAuthUserState(response.data.user, authToken);
        }
      } catch (profileError) {
        console.error('Profile fetch failed after Google login:', profileError);
      }

      return { success: true };
    } catch (error) {
      console.error('loginWithGoogle error:', error);
      throw error;
    }
  };

  const login = async (email, password, isGoogleLogin = false) => {
    if (isGoogleLogin) {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        return await loginWithGoogle(storedToken);
      }
      throw new Error('Google token not found.');
    }

    // Regular email/password login
    const response = await apiClient.post(ENDPOINTS.LOGIN, { email, password });
    
    if (response.data.success) {
      const authToken = response.data.token;
      localStorage.setItem('token', authToken);
      setToken(authToken);
      setIsAuthenticated(true);
      
      // Fetch profile data
      try {
        const profileResponse = await apiClient.get(ENDPOINTS.PROFILE);
        if (profileResponse.data.success) {
          setAuthUserState(profileResponse.data.user, authToken);
        }
      } catch (profileError) {
        console.error('Profile fetch failed after login:', profileError.response?.status, profileError.response?.data);
      }
      
      return response.data;
    }
    
    throw new Error(response?.data?.message || 'Login failed');
  };

  const logout = async () => {
    try {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        await apiClient.get(ENDPOINTS.LOGOUT).catch(() => {});
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuthState();
    }
  };

  const value = {
    isAuthenticated,
    isAdmin,
    isSupplier,
    user,
    loading,
    login,
    loginWithGoogle,
    logout,
    checkAuthStatus,
    token
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};