// ============================================
// Sahulat 911 - Auth Context Provider
// Manages user session, token, auto-login
// ============================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from '../utils/storage';
import { loginUser, registerUser, getProfile, logoutUser, updateUserProfile } from '../services/authService';
import { setOnUnauthorized } from '../services/api';
import { initSocket, disconnectSocket, getSocket, stopLiveLocationStream } from '../services/socketService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // ---- Handle forced logout (401 from API) ----
  const forceLogout = useCallback(async () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    stopLiveLocationStream();
    disconnectSocket();
    try {
      await SecureStore.deleteItemAsync('auth_token');
      await SecureStore.deleteItemAsync('user_data');
    } catch { }
  }, []);

  // Register the 401 callback
  useEffect(() => {
    setOnUnauthorized(forceLogout);
  }, [forceLogout]);

  // ---- Auto-login: check stored token on mount ----
  useEffect(() => {
    let isMounted = true;
    
    // Safety fallback: force splash screen to hide after 5 seconds
    const fallbackTimer = setTimeout(() => {
      console.log('[Auth] Fallback timer fired - forcing isLoading=false');
      if (isMounted) setIsLoading(false);
    }, 5000);

    const loadStoredAuth = async () => {
      const startTime = Date.now();
      console.log('[Auth] loadStoredAuth started');
      try {
        const storedToken = await SecureStore.getItemAsync('auth_token');
        const storedUser = await SecureStore.getItemAsync('user_data');
        console.log('[Auth] storedToken exists:', !!storedToken, 'storedUser exists:', !!storedUser);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          setIsAuthenticated(true);
          console.log('[Auth] Set isAuthenticated=true from stored data');
          initSocket(storedToken);

          // Validate token by fetching profile
          try {
            console.log('[Auth] Validating token via getProfile...');
            const profileRes = await getProfile();
            console.log('[Auth] getProfile response:', profileRes?.status);
            if (profileRes.status === 'success' && profileRes.data) {
              setUser(profileRes.data);
              await SecureStore.setItemAsync('user_data', JSON.stringify(profileRes.data));
            }
          } catch (err) {
            // Token is invalid, force logout
            console.log('[Auth] Token invalid, forcing logout. Error:', err?.message);
            await forceLogout();
          }
        } else {
          console.log('[Auth] No stored session - will show Auth screens');
        }
      } catch (err) {
        // Storage read failed
        console.log('[Auth] Storage read error:', err?.message);
      } finally {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 2500 - elapsed);
        console.log('[Auth] Splash delay remaining:', remaining, 'ms');
        setTimeout(() => {
          console.log('[Auth] Setting isLoading=false');
          if (isMounted) setIsLoading(false);
        }, remaining);
      }
    };

    loadStoredAuth();
    
    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
    };
  }, [forceLogout]);

  // ---- Listen to live maintenance/status changes from admin ----
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    
    const socket = getSocket();
    if (!socket) return;
    
    const handleUnitStatusChanged = (data) => {
      if (data.id === user.id) {
        setUser(prevUser => {
          if (!prevUser) return prevUser;
          const newStatus = data.status === 'Maintenance' ? 'Maintenance' : 'Active';
          if (prevUser.status !== newStatus) {
            return { ...prevUser, status: newStatus };
          }
          return prevUser;
        });
      }
    };

    const handleUserSuspended = (data) => {
      if (data.id === user.id) {
        forceLogout();
      }
    };
    
    socket.on('unitStatusChanged', handleUnitStatusChanged);
    socket.on('userSuspended', handleUserSuspended);
    return () => {
      socket.off('unitStatusChanged', handleUnitStatusChanged);
      socket.off('userSuspended', handleUserSuspended);
    };
  }, [isAuthenticated, user?.id, forceLogout]);

  // ---- Login ----
  const login = async (adminId, password) => {
    const response = await loginUser(adminId, password);
    if (response.status === 'success') {
      const userData = response.data;
      const authToken = response.token;

      // Check if user is pending/unverified
      if (userData.role === 'PENDING' && !userData.isEmailVerified && !userData.isPhoneVerified) {
        return { 
          success: true, 
          needsVerification: true, 
          token: authToken, 
          data: userData 
        };
      }

      setUser(userData);
      setToken(authToken);
      initSocket(authToken);

      await SecureStore.setItemAsync('auth_token', authToken);
      await SecureStore.setItemAsync('user_data', JSON.stringify(userData));

      setTimeout(() => {
        setIsAuthenticated(true);
      }, 1500); // 1.5s delay to allow button animation to finish

      return { success: true, data: userData };
    }
    return { success: false, message: response.message || 'Login failed' };
  };

  // ---- Register ----
  const register = async (userData) => {
    const response = await registerUser(userData);
    if (response.status === 'success') {
      const newUser = response.data;
      const authToken = response.token;

      setUser(newUser);
      setToken(authToken);
      initSocket(authToken);

      await SecureStore.setItemAsync('auth_token', authToken);
      await SecureStore.setItemAsync('user_data', JSON.stringify(newUser));

      setTimeout(() => {
        setIsAuthenticated(true);
      }, 1500); // 1.5s delay to allow button animation to finish

      return { success: true, data: newUser };
    }
    return { success: false, message: response.message || 'Registration failed' };
  };

  // ---- Logout ----
  const logout = async () => {
    try {
      await logoutUser();
    } catch { }
    await forceLogout();
  };

  // ---- Update Profile ----
  const updateProfile = async (data) => {
    if (!user) return { success: false };
    const userId = user.id || user._id;
    const response = await updateUserProfile(userId, data);
    if (response.status === 'success') {
      const updatedUser = response.data;
      setUser(updatedUser);
      await SecureStore.setItemAsync('user_data', JSON.stringify(updatedUser));
      return { success: true, data: updatedUser };
    }
    return { success: false, message: response.message };
  };

  // ---- Refresh Profile ----
  const refreshProfile = async () => {
    try {
      const { getProfile } = require('../services/authService');
      const response = await getProfile();
      if (response.status === 'success') {
        setUser(response.data);
        await SecureStore.setItemAsync('user_data', JSON.stringify(response.data));
      }
    } catch (e) {
      console.error('Refresh profile error:', e);
    }
  };

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
