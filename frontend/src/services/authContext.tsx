import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User } from '../types.ts';
import { api } from './api.service.ts';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (adminId: string, pass: string) => Promise<User | null>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

// Ref to track if the restore process has already run (prevents double-call in StrictMode)
  const isRestoring = useRef(false);

  // Restore Session on Mount
  useEffect(() => {
    const restoreSession = async () => {
        if (isRestoring.current) return;
        isRestoring.current = true;

        const token = localStorage.getItem('sahulat_auth_token');
        
        // 1. Check if token exists and isn't a string "undefined" (common bug)
        if (!token || token === 'undefined' || token === 'null') {
            setLoading(false);
            return;
        }

        try {
            // 2. Call /me endpoint
            const response = await api.auth.me();
            
            if (response && response.data) {
                setUser(response.data as User);
                setIsAuthenticated(true);
            } else {
                throw new Error('Invalid session response');
            }
        } catch (error: any) {
            console.error("Session restore failed:", error);
            
            // 3. CRITICAL FIX: Only logout on strict Auth errors (401/403)
            // This prevents logout on random network glitches or server 500s
            const errMsg = error.message || '';
            if (errMsg.includes('401') || errMsg.includes('403') || errMsg.includes('Invalid session')) {
                 localStorage.removeItem('sahulat_auth_token');
                 localStorage.removeItem('sahulat_user_id');
                 setUser(null);
                 setIsAuthenticated(false);
            }
        } finally {
            setLoading(false);
        }
    };
    
    restoreSession();
  }, []);

  const login = async (adminId: string, pass: string): Promise<User | null> => {
    try {
      const response: any = await api.auth.login(adminId, pass);
      
      // === BUG FIX LOGIC ===
      // 1. Extract token safely (api.service now guarantees it in response.token)
      const token = response.token || (response.data as any)?.token;
      
      // 2. Extract user data safely
      const foundUser = (response.data?.user || response.data || response) as User;

      if (token && foundUser) {
        // 3. Save the EXTRACTED variable 'token', not 'response.token'
        localStorage.setItem('sahulat_auth_token', token); 
        localStorage.setItem('sahulat_user_id', foundUser.id);
        
        setUser(foundUser);
        setIsAuthenticated(true);
        return foundUser;
      } else {
        console.error("Login failed: Missing token or user data", response);
        // This 'null' return is what triggers "Invalid Credentials" in the UI
        return null; 
      }
    } catch (error: any) {
      if (error.message !== 'Invalid Credentials' && !error.message?.includes('Suspended')) {
         console.error('Authentication system error:', error);
      }
      throw error; 
    }
  };

  const logout = async () => {
    const userId = user?.id || localStorage.getItem('sahulat_user_id');
    if (userId) {
      try {
        await api.auth.logout(userId);
      } catch (e) {
        console.error("Logout sync failed:", e);
      }
    }
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('sahulat_user_id');
    localStorage.removeItem('sahulat_auth_token'); // Clear token
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return;
    try {
      const response: any = await api.auth.updateProfile(user.id, data, user.id);
      if (response && response.data) {
        setUser(response.data as User);
      }
    } catch (error) {
      console.error('Profile update error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};