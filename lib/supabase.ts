import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// Initialize Supabase client with environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create and export the Supabase client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Helper functions for common database operations

/**
 * Get user data by user ID
 */
export async function getUserById(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('userId', userId)
    .single();
  
  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }
  
  return data;
}

/**
 * Create or update user data
 */
export async function upsertUser(userData: Partial<Database['public']['Tables']['users']['Row']>) {
  const { data, error } = await supabase
    .from('users')
    .upsert(userData)
    .select()
    .single();
  
  if (error) {
    console.error('Error upserting user:', error);
    return null;
  }
  
  return data;
}

/**
 * Get recommendations with optional filtering
 */
export async function getRecommendations(options: {
  limit?: number;
  offset?: number;
  vibe_tags?: string[];
  min_trend_score?: number;
  user_id?: string;
}) {
  const { limit = 10, offset = 0, vibe_tags, min_trend_score, user_id } = options;
  
  let query = supabase
    .from('recommendations')
    .select('*, venues(*)')
    .order('trend_score', { ascending: false })
    .limit(limit)
    .range(offset, offset + limit - 1);
  
  if (vibe_tags && vibe_tags.length > 0) {
    query = query.contains('vibe_tags', vibe_tags);
  }
  
  if (min_trend_score) {
    query = query.gte('trend_score', min_trend_score);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching recommendations:', error);
    return [];
  }
  
  // If user_id is provided, fetch saved locations to mark favorites
  if (user_id) {
    const { data: userData } = await supabase
      .from('users')
      .select('saved_locations')
      .eq('userId', user_id)
      .single();
    
    if (userData && userData.saved_locations) {
      return data.map(rec => ({
        ...rec,
        is_saved: userData.saved_locations.includes(rec.recommendationId)
      }));
    }
  }
  
  return data;
}

/**
 * Get venue by ID
 */
export async function getVenueById(venueId: string) {
  const { data, error } = await supabase
    .from('venues')
    .select('*')
    .eq('venueId', venueId)
    .single();
  
  if (error) {
    console.error('Error fetching venue:', error);
    return null;
  }
  
  return data;
}

/**
 * Save or unsave a recommendation for a user
 */
export async function toggleSavedRecommendation(userId: string, recommendationId: string) {
  // First get current saved locations
  const { data: userData } = await supabase
    .from('users')
    .select('saved_locations')
    .eq('userId', userId)
    .single();
  
  if (!userData) {
    console.error('User not found');
    return false;
  }
  
  const savedLocations = userData.saved_locations || [];
  const isAlreadySaved = savedLocations.includes(recommendationId);
  
  // Update saved locations
  const newSavedLocations = isAlreadySaved
    ? savedLocations.filter(id => id !== recommendationId)
    : [...savedLocations, recommendationId];
  
  const { error } = await supabase
    .from('users')
    .update({ saved_locations: newSavedLocations })
    .eq('userId', userId);
  
  if (error) {
    console.error('Error updating saved locations:', error);
    return false;
  }
  
  return true;
}

/**
 * Get user subscription status
 */
export async function getUserSubscription(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('subscription_tier, subscription_expiry')
    .eq('userId', userId)
    .single();
  
  if (error) {
    console.error('Error fetching subscription:', error);
    return { tier: 'free', isActive: true };
  }
  
  const isActive = data.subscription_tier === 'free' || 
    (data.subscription_expiry && new Date(data.subscription_expiry) > new Date());
  
  return {
    tier: data.subscription_tier || 'free',
    isActive,
    expiryDate: data.subscription_expiry
  };
}

