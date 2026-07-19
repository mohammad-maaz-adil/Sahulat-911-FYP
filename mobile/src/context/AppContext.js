// ============================================
// Sahulat 911 - App Context Provider
// Network state, global loading, shared data
// ============================================

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import * as Network from 'expo-network';

const AppContext = createContext(null);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [globalLoading, setGlobalLoading] = useState(false);

  // Monitor network connectivity
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const networkState = await Network.getNetworkStateAsync();
        setIsOnline(networkState.isConnected && networkState.isInternetReachable);
      } catch {
        setIsOnline(true); // Assume online if check fails
      }
    };

    // Check immediately
    checkConnection();

    // Poll every 2 seconds for live updates (expo-network doesn't have a listener API)
    const interval = setInterval(checkConnection, 2000);
    return () => clearInterval(interval);
  }, []);

  const value = useMemo(() => ({
    isOnline,
    globalLoading,
    setGlobalLoading,
  }), [isOnline, globalLoading]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
