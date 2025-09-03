/**
 * Onboarding Module
 * 
 * This module handles the user onboarding process, including
 * preference extraction, social media analysis, and onboarding state management.
 */

import { User, OnboardingStep } from '@/types';
import { extractUserPreferencesFromSocialData } from './vibe-matching';
import { upsertUser } from './api/supabase';

/**
 * Check if user needs onboarding
 */
export function needsOnboarding(user: User | null): boolean {
  if (!user) return true;
  return !user.onboarding_complete;
}

/**
 * Get onboarding steps
 */
export function getOnboardingSteps(): OnboardingStep[] {
  return [
    {
      id: 'welcome',
      title: 'Welcome',
      description: 'Welcome to VibeFinder! Let\'s get you set up.',
      completed: false,
    },
    {
      id: 'social',
      title: 'Connect Social',
      description: 'Connect your social accounts for personalized recommendations.',
      completed: false,
    },
    {
      id: 'preferences',
      title: 'Preferences',
      description: 'Tell us about your vibe preferences.',
      completed: false,
    },
  ];
}

/**
 * Complete onboarding for a user
 */
export async function completeOnboarding(
  userId: string,
  preferences: string[]
): Promise<boolean> {
  try {
    const updatedUser = await upsertUser({
      userId,
      preferences,
      onboarding_complete: true,
    });
    
    return !!updatedUser;
  } catch (error) {
    console.error('Error completing onboarding:', error);
    return false;
  }
}

/**
 * Extract preferences from social data
 */
export async function extractPreferencesFromSocial(
  platform: string,
  socialData: string
): Promise<string[]> {
  try {
    // In a real implementation, this would use different extraction methods
    // based on the platform. For now, we'll use the same method for all.
    return await extractUserPreferencesFromSocialData(socialData);
  } catch (error) {
    console.error(`Error extracting preferences from ${platform}:`, error);
    return [];
  }
}

/**
 * Generate default preferences based on user data
 */
export function generateDefaultPreferences(): string[] {
  // Default preferences for new users
  return [
    'trending',
    'popular',
    'lively',
    'social',
    'food',
    'drinks',
    'music',
    'outdoor',
    'evening',
  ];
}

/**
 * Skip onboarding but mark as complete
 */
export async function skipOnboarding(userId: string): Promise<boolean> {
  try {
    // Set default preferences and mark onboarding as complete
    const defaultPreferences = generateDefaultPreferences();
    
    const updatedUser = await upsertUser({
      userId,
      preferences: defaultPreferences,
      onboarding_complete: true,
    });
    
    return !!updatedUser;
  } catch (error) {
    console.error('Error skipping onboarding:', error);
    return false;
  }
}

