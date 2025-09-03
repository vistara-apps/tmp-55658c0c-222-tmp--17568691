/**
 * Recommendation Engine
 * 
 * This module handles the core recommendation logic, including
 * trend analysis, vibe matching, and personalized recommendations.
 */

import { Recommendation, User, Venue } from '@/types';
import * as ensembleData from './api/ensemble-data';
import * as socialKit from './api/social-kit';
import * as openAI from './api/openai';
import * as googleMaps from './api/google-maps';
import * as supabaseApi from './api/supabase';

/**
 * Generate recommendations based on trending social media content
 */
export async function generateRecommendations(
  location: { lat: number; lng: number },
  radius: number = 10, // km
  limit: number = 20
): Promise<Recommendation[]> {
  try {
    // 1. Get trending hashtags for the area
    const trendingHashtags = await ensembleData.getTrendingHashtags();
    
    if (!trendingHashtags.data || trendingHashtags.data.length === 0) {
      throw new Error('Failed to fetch trending hashtags');
    }
    
    // 2. Search for videos with these hashtags
    const videoPromises = trendingHashtags.data.slice(0, 5).map(hashtag => 
      ensembleData.searchByHashtag(hashtag, { limit: 5 })
    );
    
    const videoResults = await Promise.all(videoPromises);
    const allVideos = videoResults
      .filter(result => result.data)
      .flatMap(result => result.data?.videos || []);
    
    // 3. Filter videos by location proximity
    const nearbyVideos = allVideos.filter(video => {
      if (!video.location?.coordinates) return false;
      
      const videoLat = video.location.coordinates.latitude;
      const videoLng = video.location.coordinates.longitude;
      
      const distance = googleMaps.calculateDistance(
        location.lat,
        location.lng,
        videoLat,
        videoLng
      );
      
      return distance <= radius;
    });
    
    // 4. Process videos to extract recommendations
    const recommendationPromises = nearbyVideos.slice(0, limit).map(async video => {
      // 4.1 Get video analysis from SocialKit
      const [summaryResult, analyticsResult] = await Promise.all([
        socialKit.getVideoSummary(video.url),
        socialKit.getVideoAnalytics(video.url)
      ]);
      
      if (!summaryResult.data || !analyticsResult.data) {
        return null;
      }
      
      const summary = summaryResult.data;
      const analytics = analyticsResult.data;
      
      // 4.2 Extract location information
      let venue: Venue | null = null;
      
      if (video.location?.name) {
        // Try to get venue details from Google Maps
        const placeSearchResult = await googleMaps.searchNearbyPlaces({
          latitude: video.location.coordinates?.latitude || location.lat,
          longitude: video.location.coordinates?.longitude || location.lng,
          keyword: video.location.name,
          radius: 1000 // 1km
        });
        
        if (placeSearchResult.data?.places && placeSearchResult.data.places.length > 0) {
          const placeDetails = await googleMaps.getPlaceDetails(placeSearchResult.data.places[0].place_id);
          
          if (placeDetails.data) {
            venue = googleMaps.convertPlaceToVenue(placeDetails.data);
            
            // Save venue to database
            await supabaseApi.upsertVenue({
              venueId: venue.venueId,
              name: venue.name,
              address: venue.address,
              latitude: venue.latitude,
              longitude: venue.longitude,
              categories: venue.categories,
              website: venue.website,
              phone: venue.phone,
              hours: venue.hours,
              price_level: venue.price_level,
              rating: venue.rating,
              photos: venue.photos,
              place_id: venue.place_id
            });
          }
        }
      }
      
      // 4.3 Calculate trend score
      const trendScore = calculateTrendScore(
        analytics.data.engagement.metrics.likes,
        analytics.data.engagement.metrics.comments,
        analytics.data.engagement.metrics.shares,
        analytics.data.engagement.metrics.views,
        new Date(video.createdAt)
      );
      
      // 4.4 Extract vibe tags
      const vibeTags = await socialKit.extractVibeTags(video.url);
      
      // 4.5 Create recommendation
      const recommendation: Recommendation = {
        recommendationId: video.id,
        title: video.location?.name || `Trending spot in ${video.location?.address || 'your area'}`,
        description: summary.summary,
        venue_name: video.location?.name || 'Unknown venue',
        location: {
          lat: video.location?.coordinates?.latitude || location.lat,
          lng: video.location?.coordinates?.longitude || location.lng
        },
        address: video.location?.address || '',
        social_media_url: video.url,
        trend_score: trendScore,
        vibe_tags: vibeTags.data || video.hashtags.slice(0, 5),
        image_url: video.media.thumbnail,
        video_url: video.media.video,
        timestamp: video.createdAt,
        source_platform: video.platform,
        engagement_metrics: {
          likes: video.engagement.likes,
          comments: video.engagement.comments,
          shares: video.engagement.shares,
          views: video.engagement.views
        },
        sentiment_score: summary.sentiment.score
      };
      
      // 4.6 Save recommendation to database
      await supabaseApi.createRecommendation(recommendation);
      
      return recommendation;
    });
    
    const recommendations = (await Promise.all(recommendationPromises))
      .filter((rec): rec is Recommendation => rec !== null)
      .sort((a, b) => b.trend_score - a.trend_score);
    
    return recommendations;
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return [];
  }
}

/**
 * Get personalized recommendations for a user
 */
export async function getPersonalizedRecommendations(
  user: User,
  location: { lat: number; lng: number },
  limit: number = 10
): Promise<Recommendation[]> {
  try {
    // 1. Get all recommendations within the user's area
    const allRecommendations = await supabaseApi.getRecommendations({
      location: {
        lat: location.lat,
        lng: location.lng,
        radius: 10 // 10km radius
      },
      limit: 50 // Get a larger set to filter from
    });
    
    if (allRecommendations.length === 0) {
      // If no recommendations exist, generate new ones
      return generateRecommendations(location);
    }
    
    // 2. Filter and score recommendations based on user preferences
    const scoredRecommendations = allRecommendations.map(rec => {
      const preferenceMatchScore = calculatePreferenceMatchScore(rec, user.preferences);
      return {
        ...rec,
        preference_match_score: preferenceMatchScore,
        combined_score: (rec.trend_score * 0.7) + (preferenceMatchScore * 0.3)
      };
    });
    
    // 3. Sort by combined score and return top results
    return scoredRecommendations
      .sort((a, b) => b.combined_score - a.combined_score)
      .slice(0, limit);
  } catch (error) {
    console.error('Error getting personalized recommendations:', error);
    return [];
  }
}

/**
 * Calculate trend score based on engagement metrics and recency
 */
function calculateTrendScore(
  likes: number,
  comments: number,
  shares: number,
  views: number,
  createdAt: Date
): number {
  // Calculate engagement score
  const engagementScore = 
    (likes * 1) + 
    (comments * 2) + 
    (shares * 3) + 
    (views * 0.1);
  
  // Calculate recency score (higher for newer content)
  const now = new Date();
  const ageInHours = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  const recencyFactor = Math.max(0, 1 - (ageInHours / 72)); // Content older than 72 hours gets minimum recency
  
  // Combine scores (70% engagement, 30% recency)
  const rawScore = (engagementScore * 0.7) + (recencyFactor * 100 * 0.3);
  
  // Normalize to 0-100 scale
  return Math.min(100, Math.max(0, Math.round(rawScore)));
}

/**
 * Calculate preference match score between a recommendation and user preferences
 */
function calculatePreferenceMatchScore(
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

