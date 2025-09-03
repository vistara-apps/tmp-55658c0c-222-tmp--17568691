/**
 * Type definitions for the VibeFinder application
 */

// User
export interface User {
  userId: string;
  display_name?: string;
  email?: string;
  preferences?: string[];
  saved_locations?: string[];
  onboarding_complete?: boolean;
  subscription_tier?: 'free' | 'premium';
  subscription_expiry?: string;
  created_at?: string;
  updated_at?: string;
}

// Recommendation
export interface Recommendation {
  recommendationId: string;
  title: string;
  description: string;
  venue_name: string;
  location: {
    lat: number;
    lng: number;
  };
  address?: string;
  social_media_url: string;
  trend_score: number;
  vibe_tags: string[];
  image_url: string;
  video_url: string;
  timestamp: string;
  venueId?: string;
  source_platform?: string;
  engagement_metrics?: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  sentiment_score?: number;
  preference_match_score?: number;
  combined_score?: number;
}

// Venue
export interface Venue {
  venueId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  categories: string[];
  website?: string;
  phone?: string;
  hours?: Record<string, string>;
  price_level?: number;
  rating?: number;
  photos?: string[];
  place_id?: string;
}

// Filter Options
export interface FilterOptions {
  vibe_tags?: string[];
  categories?: string[];
  distance?: number;
  min_trend_score?: number;
  sort_by?: 'trend' | 'distance' | 'rating';
  location?: {
    lat: number;
    lng: number;
  };
}

// Subscription Plan
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  is_popular?: boolean;
}

// API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}

// Onboarding Step
export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

// Social Media Data
export interface SocialMediaData {
  platform: string;
  username?: string;
  data: string;
}

// Trend Insight
export interface TrendInsight {
  topVenues: { name: string; score: number }[];
  topTags: { topic: string; score: number }[];
  trendingTimes: { time: string; score: number }[];
}

// Trend Visualization Data
export interface TrendVisualizationData {
  timeSeriesData: { date: string; count: number; avgScore: number }[];
  tagDistribution: { tag: string; count: number }[];
}

// Notification
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: string;
}

// Saved Location
export interface SavedLocation {
  id: string;
  userId: string;
  recommendationId: string;
  recommendation: Recommendation;
  notes?: string;
  saved_at: string;
}

// User Activity
export interface UserActivity {
  id: string;
  userId: string;
  type: 'view' | 'save' | 'share' | 'visit';
  recommendationId: string;
  timestamp: string;
}

// Database Schema Types
export type Tables = {
  users: User;
  recommendations: Recommendation;
  venues: Venue;
  saved_locations: SavedLocation;
  user_activities: UserActivity;
  subscription_plans: SubscriptionPlan;
  notifications: Notification;
};

