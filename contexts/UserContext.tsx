'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAccount } from 'wagmi';
import { User } from '@/types';
import { handleUserLogin, isSubscriptionActive } from '@/lib/auth';
import { updateUserPreferences, toggleSavedRecommendation } from '@/lib/api/supabase';

interface UserContextType {
  user: User | null;
  loading: boolean;
  error: Error | null;
  isSubscriptionActive: boolean;
  updatePreferences: (preferences: string[]) => Promise<boolean>;
  toggleSavedLocation: (recommendationId: string) => Promise<boolean>;
  refreshUserData: () => Promise<void>;
}

const UserContext = createContext<UserContextType>({
  user: null,
  loading: true,
  error: null,
  isSubscriptionActive: false,
  updatePreferences: async () => false,
  toggleSavedLocation: async () => false,
  refreshUserData: async () => {},
});

export function UserProvider({ children }: { children: ReactNode }) {
  const { address, isConnected } = useAccount();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [subscriptionActive, setSubscriptionActive] = useState<boolean>(false);

  // Load user data when wallet is connected
  useEffect(() => {
    if (isConnected && address) {
      loadUserData();
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [isConnected, address]);

  // Load user data from the database
  const loadUserData = async () => {
    if (!address) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const userData = await handleUserLogin(address);
      setUser(userData);
      
      if (userData) {
        const active = await isSubscriptionActive(userData.userId);
        setSubscriptionActive(active);
      }
    } catch (err) {
      console.error('Error loading user data:', err);
      setError(err instanceof Error ? err : new Error('Failed to load user data'));
    } finally {
      setLoading(false);
    }
  };

  // Update user preferences
  const updatePreferences = async (preferences: string[]): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const success = await updateUserPreferences(user.userId, preferences);
      
      if (success) {
        setUser(prev => prev ? { ...prev, preferences } : null);
      }
      
      return success;
    } catch (err) {
      console.error('Error updating preferences:', err);
      return false;
    }
  };

  // Toggle saved location
  const toggleSavedLocation = async (recommendationId: string): Promise<boolean> => {
    if (!user) return false;
    
    try {
      const success = await toggleSavedRecommendation(user.userId, recommendationId);
      
      if (success) {
        setUser(prev => {
          if (!prev) return null;
          
          const savedLocations = [...prev.saved_locations];
          const index = savedLocations.indexOf(recommendationId);
          
          if (index === -1) {
            savedLocations.push(recommendationId);
          } else {
            savedLocations.splice(index, 1);
          }
          
          return { ...prev, saved_locations: savedLocations };
        });
      }
      
      return success;
    } catch (err) {
      console.error('Error toggling saved location:', err);
      return false;
    }
  };

  // Refresh user data
  const refreshUserData = async (): Promise<void> => {
    await loadUserData();
  };

  return (
    <UserContext.Provider
      value={{
        user,
        loading,
        error,
        isSubscriptionActive: subscriptionActive,
        updatePreferences,
        toggleSavedLocation,
        refreshUserData,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}

