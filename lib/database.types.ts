export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          userId: string
          preferences: string[]
          saved_locations: string[]
          onboarding_complete: boolean
          subscription_tier: 'free' | 'premium' | null
          subscription_expiry: string | null
          email: string | null
          display_name: string | null
          created_at: string
          last_login: string
        }
        Insert: {
          userId: string
          preferences?: string[]
          saved_locations?: string[]
          onboarding_complete?: boolean
          subscription_tier?: 'free' | 'premium' | null
          subscription_expiry?: string | null
          email?: string | null
          display_name?: string | null
          created_at?: string
          last_login?: string
        }
        Update: {
          userId?: string
          preferences?: string[]
          saved_locations?: string[]
          onboarding_complete?: boolean
          subscription_tier?: 'free' | 'premium' | null
          subscription_expiry?: string | null
          email?: string | null
          display_name?: string | null
          created_at?: string
          last_login?: string
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          recommendationId: string
          title: string
          description: string
          venue_name: string
          location: { lat: number; lng: number }
          address: string | null
          social_media_url: string
          trend_score: number
          vibe_tags: string[]
          image_url: string
          video_url: string | null
          timestamp: string
          source_platform: 'instagram' | 'tiktok' | 'other'
          engagement_metrics: Json | null
          sentiment_score: number | null
          venueId: string | null
        }
        Insert: {
          recommendationId?: string
          title: string
          description: string
          venue_name: string
          location: { lat: number; lng: number }
          address?: string | null
          social_media_url: string
          trend_score: number
          vibe_tags: string[]
          image_url: string
          video_url?: string | null
          timestamp?: string
          source_platform: 'instagram' | 'tiktok' | 'other'
          engagement_metrics?: Json | null
          sentiment_score?: number | null
          venueId?: string | null
        }
        Update: {
          recommendationId?: string
          title?: string
          description?: string
          venue_name?: string
          location?: { lat: number; lng: number }
          address?: string | null
          social_media_url?: string
          trend_score?: number
          vibe_tags?: string[]
          image_url?: string
          video_url?: string | null
          timestamp?: string
          source_platform?: 'instagram' | 'tiktok' | 'other'
          engagement_metrics?: Json | null
          sentiment_score?: number | null
          venueId?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recommendations_venueId_fkey"
            columns: ["venueId"]
            referencedRelation: "venues"
            referencedColumns: ["venueId"]
          }
        ]
      }
      venues: {
        Row: {
          venueId: string
          name: string
          address: string
          latitude: number
          longitude: number
          categories: string[]
          description: string | null
          website: string | null
          phone: string | null
          hours: Json | null
          price_level: number | null
          rating: number | null
          photos: string[] | null
          place_id: string | null
        }
        Insert: {
          venueId?: string
          name: string
          address: string
          latitude: number
          longitude: number
          categories: string[]
          description?: string | null
          website?: string | null
          phone?: string | null
          hours?: Json | null
          price_level?: number | null
          rating?: number | null
          photos?: string[] | null
          place_id?: string | null
        }
        Update: {
          venueId?: string
          name?: string
          address?: string
          latitude?: number
          longitude?: number
          categories?: string[]
          description?: string | null
          website?: string | null
          phone?: string | null
          hours?: Json | null
          price_level?: number | null
          rating?: number | null
          photos?: string[] | null
          place_id?: string | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          id: string
          name: string
          price: number
          interval: 'month' | 'year'
          features: string[]
          is_popular: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          price: number
          interval: 'month' | 'year'
          features: string[]
          is_popular?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          price?: number
          interval?: 'month' | 'year'
          features?: string[]
          is_popular?: boolean
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

