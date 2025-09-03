/**
 * Authentication Service
 * 
 * This service handles user authentication, session management,
 * and related functionality.
 */

import { useAccount } from 'wagmi';
import { supabase } from './api/supabase';
import { User } from '@/types';

/**
 * Check if user exists in the database
 */
export async function checkUserExists(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('users')
    .select('userId')
    .eq('userId', userId)
    .single();
  
  if (error) {
    if (error.code === 'PGRST116') {
      // PGRST116 is the error code for "no rows found"
      return false;
    }
    console.error('Error checking if user exists:', error);
    return false;
  }
  
  return !!data;
}

/**
 * Create a new user in the database
 */
export async function createUser(userId: string, userData: Partial<User> = {}): Promise<User | null> {
  const newUser = {
    userId,
    preferences: [],
    saved_locations: [],
    onboarding_complete: false,
    subscription_tier: 'free' as const,
    created_at: new Date().toISOString(),
    last_login: new Date().toISOString(),
    ...userData,
  };
  
  const { data, error } = await supabase
    .from('users')
    .insert(newUser)
    .select()
    .single();
  
  if (error) {
    console.error('Error creating user:', error);
    return null;
  }
  
  return data as User;
}

/**
 * Get user data from the database
 */
export async function getUserData(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('userId', userId)
    .single();
  
  if (error) {
    console.error('Error fetching user data:', error);
    return null;
  }
  
  return data as User;
}

/**
 * Update user's last login timestamp
 */
export async function updateLastLogin(userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('users')
    .update({ last_login: new Date().toISOString() })
    .eq('userId', userId);
  
  if (error) {
    console.error('Error updating last login:', error);
    return false;
  }
  
  return true;
}

/**
 * Handle user login
 * This function checks if the user exists, creates them if they don't,
 * and updates their last login timestamp.
 */
export async function handleUserLogin(userId: string): Promise<User | null> {
  try {
    const userExists = await checkUserExists(userId);
    
    if (!userExists) {
      return await createUser(userId);
    }
    
    await updateLastLogin(userId);
    return await getUserData(userId);
  } catch (error) {
    console.error('Error handling user login:', error);
    return null;
  }
}

/**
 * Check if user's subscription is active
 */
export async function isSubscriptionActive(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('users')
    .select('subscription_tier, subscription_expiry')
    .eq('userId', userId)
    .single();
  
  if (error) {
    console.error('Error checking subscription status:', error);
    return false;
  }
  
  if (data.subscription_tier === 'free') {
    return true; // Free tier is always active
  }
  
  if (!data.subscription_expiry) {
    return false; // No expiry date for premium tier means inactive
  }
  
  // Check if subscription is still valid
  const expiryDate = new Date(data.subscription_expiry);
  const now = new Date();
  
  return expiryDate > now;
}

/**
 * Custom hook to handle authentication
 */
export function useAuth() {
  const { address, isConnected } = useAccount();
  
  const login = async (): Promise<User | null> => {
    if (!address) return null;
    return await handleUserLogin(address);
  };
  
  const logout = async (): Promise<void> => {
    // Wallet disconnection is handled by wagmi
    // This is just a placeholder for any additional logout logic
  };
  
  return {
    userId: address,
    isAuthenticated: isConnected,
    login,
    logout,
  };
}

