/**
 * Supabase API Service
 * 
 * This module handles all interactions with the Supabase backend,
 * including database operations and authentication.
 */

import { createClient } from '@supabase/supabase-js';
import { User, Recommendation, Venue, SavedLocation, SubscriptionPlan, Tables } from '@/types';
import { calculateDistance } from '../geolocation';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient<Tables>(supabaseUrl, supabaseKey);

/**
 * Get user data by ID
 */
export async function getUserData(userId: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('userId', userId)
      .single();
    
    if (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in getUserData:', error);
    return null;
  }
}

/**
 * Create or update user data
 */
export async function upsertUser(userData: Partial<User> & { userId: string }): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .upsert({
        ...userData,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error upserting user data:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in upsertUser:', error);
    return null;
  }
}

/**
 * Update user preferences
 */
export async function updateUserPreferences(userId: string, preferences: string[]): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('users')
      .update({
        preferences,
        updated_at: new Date().toISOString(),
      })
      .eq('userId', userId);
    
    if (error) {
      console.error('Error updating user preferences:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in updateUserPreferences:', error);
    return false;
  }
}

/**
 * Update user subscription
 */
export async function updateUserSubscription(
  userId: string,
  subscription_tier: 'free' | 'premium',
  subscription_expiry: string | null
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('users')
      .update({
        subscription_tier,
        subscription_expiry,
        updated_at: new Date().toISOString(),
      })
      .eq('userId', userId);
    
    if (error) {
      console.error('Error updating user subscription:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in updateUserSubscription:', error);
    return false;
  }
}

/**
 * Get subscription plans
 */
export async function getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  try {
    const { data, error } = await supabase
      .from('subscription_plans')
      .select('*')
      .order('price');
    
    if (error) {
      console.error('Error fetching subscription plans:', error);
      return [];
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in getSubscriptionPlans:', error);
    return [];
  }
}

/**
 * Create a new recommendation
 */
export async function createRecommendation(recommendation: Recommendation): Promise<Recommendation | null> {
  try {
    const { data, error } = await supabase
      .from('recommendations')
      .insert({
        ...recommendation,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error creating recommendation:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in createRecommendation:', error);
    return null;
  }
}

/**
 * Get recommendations with filtering
 */
export async function getRecommendations(options: {
  limit?: number;
  offset?: number;
  vibe_tags?: string[];
  min_trend_score?: number;
  user_id?: string;
  location?: {
    lat: number;
    lng: number;
    radius: number;
  };
}): Promise<Recommendation[]> {
  try {
    let query = supabase
      .from('recommendations')
      .select('*');
    
    // Apply filters
    if (options.vibe_tags && options.vibe_tags.length > 0) {
      // This is a simplified approach; in a real implementation,
      // you would use a more sophisticated query for array containment
      query = query.contains('vibe_tags', options.vibe_tags);
    }
    
    if (options.min_trend_score !== undefined) {
      query = query.gte('trend_score', options.min_trend_score);
    }
    
    // Apply pagination
    if (options.limit !== undefined) {
      query = query.limit(options.limit);
    }
    
    if (options.offset !== undefined) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }
    
    // Execute query
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching recommendations:', error);
      return [];
    }
    
    // Filter by location (client-side)
    let filteredData = data || [];
    
    if (options.location) {
      filteredData = filteredData.filter(rec => {
        const distance = calculateDistance(
          options.location!.lat,
          options.location!.lng,
          rec.location.lat,
          rec.location.lng
        );
        
        return distance <= options.location!.radius;
      });
    }
    
    return filteredData;
  } catch (error) {
    console.error('Error in getRecommendations:', error);
    return [];
  }
}

/**
 * Get recommendation by ID
 */
export async function getRecommendationById(recommendationId: string): Promise<Recommendation | null> {
  try {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('recommendationId', recommendationId)
      .single();
    
    if (error) {
      console.error('Error fetching recommendation:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in getRecommendationById:', error);
    return null;
  }
}

/**
 * Save a recommendation for a user
 */
export async function saveRecommendation(
  userId: string,
  recommendationId: string,
  notes?: string
): Promise<SavedLocation | null> {
  try {
    const { data, error } = await supabase
      .from('saved_locations')
      .insert({
        userId,
        recommendationId,
        notes,
        saved_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error saving recommendation:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in saveRecommendation:', error);
    return null;
  }
}

/**
 * Get saved recommendations for a user
 */
export async function getSavedRecommendations(userId: string): Promise<SavedLocation[]> {
  try {
    const { data, error } = await supabase
      .from('saved_locations')
      .select(`
        *,
        recommendation:recommendationId(*)
      `)
      .eq('userId', userId)
      .order('saved_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching saved recommendations:', error);
      return [];
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in getSavedRecommendations:', error);
    return [];
  }
}

/**
 * Remove a saved recommendation
 */
export async function removeSavedRecommendation(
  userId: string,
  recommendationId: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('saved_locations')
      .delete()
      .eq('userId', userId)
      .eq('recommendationId', recommendationId);
    
    if (error) {
      console.error('Error removing saved recommendation:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in removeSavedRecommendation:', error);
    return false;
  }
}

/**
 * Create or update a venue
 */
export async function upsertVenue(venue: Venue): Promise<Venue | null> {
  try {
    const { data, error } = await supabase
      .from('venues')
      .upsert({
        ...venue,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) {
      console.error('Error upserting venue:', error);
      return null;
    }
    
    return data;
  } catch (error) {
    console.error('Error in upsertVenue:', error);
    return null;
  }
}

/**
 * Get venue by ID
 */
export async function getVenueById(venueId: string): Promise<Venue | null> {
  try {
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
  } catch (error) {
    console.error('Error in getVenueById:', error);
    return null;
  }
}

/**
 * Track user activity
 */
export async function trackUserActivity(
  userId: string,
  type: 'view' | 'save' | 'share' | 'visit',
  recommendationId: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_activities')
      .insert({
        userId,
        type,
        recommendationId,
        timestamp: new Date().toISOString(),
      });
    
    if (error) {
      console.error('Error tracking user activity:', error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error in trackUserActivity:', error);
    return false;
  }
}

