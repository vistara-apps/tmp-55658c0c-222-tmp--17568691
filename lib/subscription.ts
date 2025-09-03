/**
 * Subscription Module
 * 
 * This module handles subscription management, payment processing,
 * and access control for premium features.
 */

import { User, SubscriptionPlan } from '@/types';
import { updateUserSubscription, getSubscriptionPlans } from './api/supabase';

/**
 * Check if user has premium access
 */
export async function hasPremiumAccess(user: User | null): Promise<boolean> {
  if (!user) return false;
  
  // Free tier always has basic access
  if (user.subscription_tier === 'free') return false;
  
  // Check if premium subscription is active
  if (user.subscription_tier === 'premium') {
    // Check if subscription has expired
    if (!user.subscription_expiry) return false;
    
    const expiryDate = new Date(user.subscription_expiry);
    const now = new Date();
    
    return expiryDate > now;
  }
  
  return false;
}

/**
 * Get available subscription plans
 */
export async function getAvailablePlans(): Promise<SubscriptionPlan[]> {
  return await getSubscriptionPlans();
}

/**
 * Subscribe user to a plan
 */
export async function subscribeToPlan(
  userId: string,
  planId: string
): Promise<boolean> {
  try {
    // Get plan details
    const plans = await getSubscriptionPlans();
    const plan = plans.find(p => p.id === planId);
    
    if (!plan) {
      throw new Error('Invalid plan ID');
    }
    
    // In a real implementation, this would handle payment processing
    // For now, we'll just update the user's subscription
    
    // Calculate expiry date based on plan interval
    const now = new Date();
    let expiryDate: Date;
    
    if (plan.interval === 'month') {
      expiryDate = new Date(now.setMonth(now.getMonth() + 1));
    } else if (plan.interval === 'year') {
      expiryDate = new Date(now.setFullYear(now.getFullYear() + 1));
    } else {
      expiryDate = new Date(now.setMonth(now.getMonth() + 1)); // Default to 1 month
    }
    
    // Update user subscription
    const success = await updateUserSubscription(
      userId,
      plan.name.toLowerCase() as 'free' | 'premium',
      expiryDate.toISOString()
    );
    
    return success;
  } catch (error) {
    console.error('Error subscribing to plan:', error);
    return false;
  }
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(userId: string): Promise<boolean> {
  try {
    // In a real implementation, this would handle cancellation with payment provider
    // For now, we'll just update the user's subscription to free tier
    
    const success = await updateUserSubscription(
      userId,
      'free',
      null
    );
    
    return success;
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    return false;
  }
}

/**
 * Check if feature is available for user's subscription tier
 */
export function isFeatureAvailable(
  featureName: string,
  user: User | null
): boolean {
  if (!user) return false;
  
  // Define features available for each tier
  const freeFeatures = [
    'basic_recommendations',
    'map_view',
    'basic_filters',
    'save_locations',
  ];
  
  const premiumFeatures = [
    ...freeFeatures,
    'advanced_filtering',
    'personalized_recommendations',
    'trend_insights',
    'unlimited_saved_locations',
    'ad_free',
  ];
  
  // Check if feature is available for user's tier
  if (user.subscription_tier === 'premium') {
    return premiumFeatures.includes(featureName);
  }
  
  return freeFeatures.includes(featureName);
}

/**
 * Get subscription details
 */
export function getSubscriptionDetails(user: User | null): {
  tier: 'free' | 'premium';
  isActive: boolean;
  expiryDate: string | null;
  features: string[];
} {
  if (!user) {
    return {
      tier: 'free',
      isActive: true,
      expiryDate: null,
      features: [
        'Basic recommendations',
        'Map view',
        'Basic filters',
        'Save up to 5 locations',
      ],
    };
  }
  
  const tier = user.subscription_tier || 'free';
  let isActive = true;
  
  if (tier === 'premium' && user.subscription_expiry) {
    const expiryDate = new Date(user.subscription_expiry);
    const now = new Date();
    isActive = expiryDate > now;
  }
  
  const features = tier === 'premium'
    ? [
        'Advanced filtering',
        'Personalized recommendations',
        'Trend insights',
        'Ad-free experience',
        'Unlimited saved locations',
        'Premium support',
      ]
    : [
        'Basic recommendations',
        'Map view',
        'Basic filters',
        'Save up to 5 locations',
      ];
  
  return {
    tier: tier as 'free' | 'premium',
    isActive,
    expiryDate: user.subscription_expiry,
    features,
  };
}

