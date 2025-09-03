/**
 * Vibe Matching Module
 * 
 * This module handles the matching of user preferences to recommendations,
 * including preference analysis, vibe matching algorithms, and personalization.
 */

import { Recommendation, User } from '@/types';
import { analyzeUserPreferences } from './api/openai';

/**
 * Calculate preference match score between a recommendation and user preferences
 */
export function calculatePreferenceMatchScore(
  recommendation: Recommendation,
  userPreferences: string[]
): number {
  if (!userPreferences || userPreferences.length === 0) {
    return 50; // Neutral score if no preferences
  }
  
  // Count matching tags
  const matchingTags = recommendation.vibe_tags.filter(tag => 
    userPreferences.includes(tag)
  );
  
  // Calculate match percentage
  const matchPercentage = (matchingTags.length / userPreferences.length) * 100;
  
  // Ensure score is between 0-100
  return Math.min(100, Math.max(0, Math.round(matchPercentage)));
}

/**
 * Get matching tags between recommendation and user preferences
 */
export function getMatchingTags(
  recommendation: Recommendation,
  userPreferences: string[]
): string[] {
  if (!userPreferences || userPreferences.length === 0) {
    return [];
  }
  
  return recommendation.vibe_tags.filter(tag => userPreferences.includes(tag));
}

/**
 * Sort recommendations by preference match score
 */
export function sortByPreferenceMatch(
  recommendations: Recommendation[],
  userPreferences: string[]
): Recommendation[] {
  return [...recommendations].sort((a, b) => {
    const scoreA = calculatePreferenceMatchScore(a, userPreferences);
    const scoreB = calculatePreferenceMatchScore(b, userPreferences);
    return scoreB - scoreA;
  });
}

/**
 * Filter recommendations by minimum preference match score
 */
export function filterByMinimumMatchScore(
  recommendations: Recommendation[],
  userPreferences: string[],
  minimumScore: number = 30
): Recommendation[] {
  return recommendations.filter(rec => {
    const score = calculatePreferenceMatchScore(rec, userPreferences);
    return score >= minimumScore;
  });
}

/**
 * Analyze social data to extract user preferences
 */
export async function extractUserPreferencesFromSocialData(
  socialData: string
): Promise<string[]> {
  try {
    const result = await analyzeUserPreferences(socialData);
    
    if (result.error || !result.data) {
      console.error('Error extracting preferences:', result.error);
      return [];
    }
    
    return result.data;
  } catch (error) {
    console.error('Error in preference extraction:', error);
    return [];
  }
}

/**
 * Generate personalized recommendation descriptions
 */
export function generatePersonalizedDescriptions(
  recommendation: Recommendation,
  userPreferences: string[]
): string {
  const matchingTags = getMatchingTags(recommendation, userPreferences);
  
  if (matchingTags.length === 0) {
    return recommendation.description;
  }
  
  // Create a personalized intro based on matching tags
  let personalizedIntro = '';
  
  if (matchingTags.length === 1) {
    personalizedIntro = `Perfect for your ${matchingTags[0]} vibe! `;
  } else if (matchingTags.length === 2) {
    personalizedIntro = `Matches your ${matchingTags[0]} and ${matchingTags[1]} preferences! `;
  } else {
    const lastTag = matchingTags.pop();
    personalizedIntro = `Great for your ${matchingTags.join(', ')} and ${lastTag} vibes! `;
  }
  
  return personalizedIntro + recommendation.description;
}

/**
 * Calculate combined score (trend + preference match)
 */
export function calculateCombinedScore(
  recommendation: Recommendation,
  userPreferences: string[],
  trendWeight: number = 0.7,
  preferenceWeight: number = 0.3
): number {
  const trendScore = recommendation.trend_score;
  const preferenceScore = calculatePreferenceMatchScore(recommendation, userPreferences);
  
  return (trendScore * trendWeight) + (preferenceScore * preferenceWeight);
}

/**
 * Sort recommendations by combined score
 */
export function sortByCombinedScore(
  recommendations: Recommendation[],
  userPreferences: string[],
  trendWeight: number = 0.7,
  preferenceWeight: number = 0.3
): Recommendation[] {
  return [...recommendations].sort((a, b) => {
    const scoreA = calculateCombinedScore(a, userPreferences, trendWeight, preferenceWeight);
    const scoreB = calculateCombinedScore(b, userPreferences, trendWeight, preferenceWeight);
    return scoreB - scoreA;
  });
}

