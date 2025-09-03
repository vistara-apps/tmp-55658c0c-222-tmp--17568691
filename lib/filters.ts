/**
 * Filters Module
 * 
 * This module handles filtering and sorting of recommendations
 * based on various criteria.
 */

import { Recommendation, FilterOptions } from '@/types';
import { calculateDistance } from './geolocation';

/**
 * Filter recommendations based on filter options
 */
export function filterRecommendations(
  recommendations: Recommendation[],
  filters: FilterOptions
): Recommendation[] {
  let filtered = [...recommendations];
  
  // Filter by vibe tags
  if (filters.vibe_tags && filters.vibe_tags.length > 0) {
    filtered = filtered.filter(rec => 
      rec.vibe_tags.some(tag => filters.vibe_tags?.includes(tag))
    );
  }
  
  // Filter by categories
  if (filters.categories && filters.categories.length > 0) {
    filtered = filtered.filter(rec => {
      // If the recommendation has a venueId, check its categories
      if (rec.venueId) {
        // This would require joining with the venues table
        // For now, we'll just check if any vibe tag matches a category
        return rec.vibe_tags.some(tag => filters.categories?.includes(tag));
      }
      return false;
    });
  }
  
  // Filter by trend score
  if (filters.min_trend_score !== undefined) {
    filtered = filtered.filter(rec => rec.trend_score >= filters.min_trend_score!);
  }
  
  // Filter by distance
  if (filters.distance !== undefined && filters.location) {
    filtered = filtered.filter(rec => {
      const distance = calculateDistance(
        filters.location!.lat,
        filters.location!.lng,
        rec.location.lat,
        rec.location.lng
      );
      
      return distance <= filters.distance!;
    });
  }
  
  return filtered;
}

/**
 * Sort recommendations based on sort criteria
 */
export function sortRecommendations(
  recommendations: Recommendation[],
  sortBy: 'trend' | 'distance' | 'rating' = 'trend',
  userLocation?: { lat: number; lng: number }
): Recommendation[] {
  const sorted = [...recommendations];
  
  switch (sortBy) {
    case 'trend':
      return sorted.sort((a, b) => b.trend_score - a.trend_score);
    
    case 'distance':
      if (!userLocation) return sorted;
      
      return sorted.sort((a, b) => {
        const distanceA = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          a.location.lat,
          a.location.lng
        );
        
        const distanceB = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          b.location.lat,
          b.location.lng
        );
        
        return distanceA - distanceB;
      });
    
    case 'rating':
      return sorted.sort((a, b) => {
        // If sentiment score is available, use it
        if (a.sentiment_score !== undefined && b.sentiment_score !== undefined) {
          return b.sentiment_score - a.sentiment_score;
        }
        
        // Otherwise, fall back to trend score
        return b.trend_score - a.trend_score;
      });
    
    default:
      return sorted;
  }
}

/**
 * Apply filters and sorting to recommendations
 */
export function applyFiltersAndSort(
  recommendations: Recommendation[],
  filters: FilterOptions
): Recommendation[] {
  const filtered = filterRecommendations(recommendations, filters);
  return sortRecommendations(filtered, filters.sort_by, filters.location);
}

/**
 * Get all unique vibe tags from recommendations
 */
export function getAllVibeTags(recommendations: Recommendation[]): string[] {
  const tagsSet = new Set<string>();
  
  recommendations.forEach(rec => {
    rec.vibe_tags.forEach(tag => tagsSet.add(tag));
  });
  
  return Array.from(tagsSet);
}

/**
 * Get all unique categories from recommendations
 */
export function getAllCategories(recommendations: Recommendation[]): string[] {
  const categoriesSet = new Set<string>();
  
  recommendations.forEach(rec => {
    // For now, we'll just use vibe tags as categories
    // In a real implementation, this would use venue categories
    rec.vibe_tags.forEach(tag => categoriesSet.add(tag));
  });
  
  return Array.from(categoriesSet);
}

