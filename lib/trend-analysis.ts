/**
 * Trend Analysis Module
 * 
 * This module handles the analysis of social media trends,
 * including trend scoring, trend detection, and trend visualization.
 */

import { Recommendation } from '@/types';

/**
 * Calculate trend score for a recommendation
 */
export function calculateTrendScore(recommendation: Recommendation): number {
  if (!recommendation.engagement_metrics) {
    return recommendation.trend_score || 50; // Default score if no metrics
  }
  
  const { likes = 0, comments = 0, shares = 0, views = 0 } = recommendation.engagement_metrics;
  
  // Calculate engagement score
  const engagementScore = 
    (likes * 1) + 
    (comments * 2) + 
    (shares * 3) + 
    (views * 0.1);
  
  // Calculate recency score (higher for newer content)
  const now = new Date();
  const createdAt = new Date(recommendation.timestamp);
  const ageInHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  const recencyFactor = Math.max(0, 1 - (ageInHours / 72)); // Content older than 72 hours gets minimum recency
  
  // Combine scores (70% engagement, 30% recency)
  const rawScore = (engagementScore * 0.7) + (recencyFactor * 100 * 0.3);
  
  // Normalize to 0-100 scale
  return Math.min(100, Math.max(0, Math.round(rawScore)));
}

/**
 * Identify trending topics from a set of recommendations
 */
export function identifyTrendingTopics(recommendations: Recommendation[]): { topic: string; score: number }[] {
  // Extract all vibe tags and count occurrences
  const tagCounts: Record<string, number> = {};
  
  recommendations.forEach(rec => {
    rec.vibe_tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  
  // Calculate trend score for each tag
  const tagScores = Object.entries(tagCounts).map(([tag, count]) => {
    // Calculate average trend score for recommendations with this tag
    const tagsWithScore = recommendations
      .filter(rec => rec.vibe_tags.includes(tag))
      .map(rec => rec.trend_score);
    
    const avgTrendScore = tagsWithScore.reduce((sum, score) => sum + score, 0) / tagsWithScore.length;
    
    // Combine occurrence count and trend score
    const score = (count / recommendations.length) * 50 + (avgTrendScore * 0.5);
    
    return { topic: tag, score };
  });
  
  // Sort by score and return top results
  return tagScores.sort((a, b) => b.score - a.score);
}

/**
 * Get trend insights for a specific location
 */
export function getTrendInsights(
  recommendations: Recommendation[],
  location: { lat: number; lng: number }
): {
  topVenues: { name: string; score: number }[];
  topTags: { topic: string; score: number }[];
  trendingTimes: { time: string; score: number }[];
} {
  // Get top venues
  const venueScores: Record<string, { count: number; totalScore: number }> = {};
  
  recommendations.forEach(rec => {
    if (!venueScores[rec.venue_name]) {
      venueScores[rec.venue_name] = { count: 0, totalScore: 0 };
    }
    
    venueScores[rec.venue_name].count += 1;
    venueScores[rec.venue_name].totalScore += rec.trend_score;
  });
  
  const topVenues = Object.entries(venueScores)
    .map(([name, { count, totalScore }]) => ({
      name,
      score: totalScore / count
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  
  // Get top tags
  const topTags = identifyTrendingTopics(recommendations).slice(0, 10);
  
  // Analyze trending times
  const timeScores: Record<string, { count: number; totalScore: number }> = {
    'morning': { count: 0, totalScore: 0 },
    'afternoon': { count: 0, totalScore: 0 },
    'evening': { count: 0, totalScore: 0 },
    'night': { count: 0, totalScore: 0 }
  };
  
  recommendations.forEach(rec => {
    const date = new Date(rec.timestamp);
    const hour = date.getHours();
    
    let timeOfDay: string;
    if (hour >= 5 && hour < 12) {
      timeOfDay = 'morning';
    } else if (hour >= 12 && hour < 17) {
      timeOfDay = 'afternoon';
    } else if (hour >= 17 && hour < 21) {
      timeOfDay = 'evening';
    } else {
      timeOfDay = 'night';
    }
    
    timeScores[timeOfDay].count += 1;
    timeScores[timeOfDay].totalScore += rec.trend_score;
  });
  
  const trendingTimes = Object.entries(timeScores)
    .map(([time, { count, totalScore }]) => ({
      time,
      score: count > 0 ? totalScore / count : 0
    }))
    .sort((a, b) => b.score - a.score);
  
  return {
    topVenues,
    topTags,
    trendingTimes
  };
}

/**
 * Generate trend visualization data
 */
export function generateTrendVisualizationData(recommendations: Recommendation[]): {
  timeSeriesData: { date: string; count: number; avgScore: number }[];
  tagDistribution: { tag: string; count: number }[];
} {
  // Group recommendations by day
  const dayGroups: Record<string, Recommendation[]> = {};
  
  recommendations.forEach(rec => {
    const date = new Date(rec.timestamp);
    const dateString = date.toISOString().split('T')[0];
    
    if (!dayGroups[dateString]) {
      dayGroups[dateString] = [];
    }
    
    dayGroups[dateString].push(rec);
  });
  
  // Generate time series data
  const timeSeriesData = Object.entries(dayGroups)
    .map(([date, recs]) => ({
      date,
      count: recs.length,
      avgScore: recs.reduce((sum, rec) => sum + rec.trend_score, 0) / recs.length
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Generate tag distribution
  const tagCounts: Record<string, number> = {};
  
  recommendations.forEach(rec => {
    rec.vibe_tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  
  const tagDistribution = Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);
  
  return {
    timeSeriesData,
    tagDistribution
  };
}

