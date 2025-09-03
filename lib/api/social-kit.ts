/**
 * SocialKit API Service
 * 
 * This module handles interactions with the SocialKit API for
 * video analysis and content understanding.
 */

import { ApiResponse } from '@/types';

const API_BASE_URL = 'https://api.socialkit.dev';
const API_KEY = process.env.SOCIAL_KIT_API_KEY || '';

/**
 * Get video summary
 */
export async function getVideoSummary(videoUrl: string): Promise<ApiResponse<{
  summary: string;
  sentiment: {
    score: number;
    label: 'positive' | 'neutral' | 'negative';
  };
}>> {
  try {
    // In a real implementation, this would call the actual API
    // For now, we'll return mock data
    
    // Generate a deterministic but varied response based on the videoUrl
    const hash = videoUrl.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Mock sentiments
    const sentiments = [
      { score: 0.8, label: 'positive' as const },
      { score: 0.6, label: 'positive' as const },
      { score: 0.2, label: 'neutral' as const },
      { score: 0.5, label: 'neutral' as const },
      { score: -0.3, label: 'negative' as const },
    ];
    
    // Select sentiment based on hash
    const sentiment = sentiments[hash % sentiments.length];
    
    // Mock summaries
    const summaries = [
      'A lively venue with great music and an energetic crowd. The atmosphere is electric with people dancing and enjoying craft cocktails.',
      'A cozy café with a relaxed ambiance. People are enjoying specialty coffee and pastries while working or chatting with friends.',
      'An upscale restaurant with elegant decor. Diners are savoring gourmet dishes and fine wines in an intimate setting.',
      'A trendy rooftop bar with stunning city views. Patrons are mingling and taking photos of colorful signature drinks.',
      'A bustling outdoor market with various food stalls. Visitors are exploring different cuisines and shopping for artisanal products.',
    ];
    
    // Select summary based on hash
    const summary = summaries[hash % summaries.length];
    
    return {
      success: true,
      data: {
        summary,
        sentiment,
      },
    };
  } catch (error) {
    console.error('Error getting video summary:', error);
    return {
      success: false,
      error: 'Failed to get video summary',
    };
  }
}

/**
 * Get video transcript
 */
export async function getVideoTranscript(videoUrl: string): Promise<ApiResponse<{
  transcript: string;
  language: string;
}>> {
  try {
    // In a real implementation, this would call the actual API
    // For now, we'll return mock data
    
    // Generate a deterministic but varied response based on the videoUrl
    const hash = videoUrl.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Mock transcripts
    const transcripts = [
      'Hey everyone! I\'m here at this amazing spot downtown. The vibes are incredible, and the drinks are even better. You have to check out their signature cocktail. Look at this place - it\'s packed tonight!',
      'Good morning! Just found this hidden gem of a café. The coffee is to die for, and they have these amazing pastries that are baked fresh daily. It\'s so cozy in here, perfect for a rainy day.',
      'Welcome to the best rooftop bar in the city! The view is absolutely stunning, especially at sunset. They have a DJ playing tonight, and the crowd is really fun. Definitely worth the visit!',
      'I\'m at the weekend market, and it\'s absolutely buzzing today! So many food stalls to choose from. I just tried this amazing street food that I\'ve never had before. The flavors are incredible!',
      'Just discovered this new art gallery that opened last week. The exhibition is mind-blowing, featuring local artists. They also have a small café inside where you can discuss the artwork. Highly recommend!',
    ];
    
    // Select transcript based on hash
    const transcript = transcripts[hash % transcripts.length];
    
    return {
      success: true,
      data: {
        transcript,
        language: 'en',
      },
    };
  } catch (error) {
    console.error('Error getting video transcript:', error);
    return {
      success: false,
      error: 'Failed to get video transcript',
    };
  }
}

/**
 * Get video analytics
 */
export async function getVideoAnalytics(videoUrl: string): Promise<ApiResponse<{
  data: {
    engagement: {
      metrics: {
        likes: number;
        comments: number;
        shares: number;
        views: number;
      };
      growth_rate: number;
    };
    content: {
      topics: string[];
      keywords: string[];
      entities: {
        name: string;
        type: string;
      }[];
    };
  };
}>> {
  try {
    // In a real implementation, this would call the actual API
    // For now, we'll return mock data
    
    // Generate a deterministic but varied response based on the videoUrl
    const hash = videoUrl.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Mock topics
    const allTopics = [
      ['nightlife', 'cocktails', 'music', 'dancing'],
      ['coffee', 'café', 'relaxation', 'work'],
      ['dining', 'gourmet', 'wine', 'date night'],
      ['rooftop', 'views', 'drinks', 'sunset'],
      ['market', 'food', 'shopping', 'local'],
    ];
    
    // Mock keywords
    const allKeywords = [
      ['trendy', 'vibrant', 'energetic', 'loud', 'fun', 'crowded'],
      ['cozy', 'quiet', 'relaxing', 'comfortable', 'artisanal', 'warm'],
      ['elegant', 'sophisticated', 'intimate', 'upscale', 'romantic', 'refined'],
      ['scenic', 'stylish', 'social', 'photogenic', 'hip', 'exclusive'],
      ['bustling', 'diverse', 'authentic', 'lively', 'cultural', 'affordable'],
    ];
    
    // Mock entities
    const allEntities = [
      [
        { name: 'Downtown Lounge', type: 'venue' },
        { name: 'DJ Smith', type: 'person' },
        { name: 'Signature Cocktail', type: 'product' },
      ],
      [
        { name: 'Artisan Café', type: 'venue' },
        { name: 'Specialty Coffee', type: 'product' },
        { name: 'Fresh Pastries', type: 'product' },
      ],
      [
        { name: 'Gourmet Restaurant', type: 'venue' },
        { name: 'Chef Johnson', type: 'person' },
        { name: 'Wine Selection', type: 'product' },
      ],
      [
        { name: 'Skyline Bar', type: 'venue' },
        { name: 'City View', type: 'location' },
        { name: 'Sunset Cocktail', type: 'product' },
      ],
      [
        { name: 'Weekend Market', type: 'venue' },
        { name: 'Street Food Alley', type: 'location' },
        { name: 'Artisanal Products', type: 'product' },
      ],
    ];
    
    // Select data based on hash
    const index = hash % 5;
    const topics = allTopics[index];
    const keywords = allKeywords[index];
    const entities = allEntities[index];
    
    // Generate engagement metrics
    const likes = 1000 + (hash % 9000);
    const comments = 100 + (hash % 900);
    const shares = 50 + (hash % 450);
    const views = 10000 + (hash % 90000);
    
    return {
      success: true,
      data: {
        data: {
          engagement: {
            metrics: {
              likes,
              comments,
              shares,
              views,
            },
            growth_rate: 1 + (hash % 10) / 10,
          },
          content: {
            topics,
            keywords,
            entities,
          },
        },
      },
    };
  } catch (error) {
    console.error('Error getting video analytics:', error);
    return {
      success: false,
      error: 'Failed to get video analytics',
    };
  }
}

/**
 * Extract vibe tags from video
 */
export async function extractVibeTags(videoUrl: string): Promise<ApiResponse<string[]>> {
  try {
    // In a real implementation, this would call the actual API
    // For now, we'll return mock data
    
    // Generate a deterministic but varied response based on the videoUrl
    const hash = videoUrl.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Mock vibe tags
    const allVibeTags = [
      ['lively', 'energetic', 'loud', 'trendy', 'nightlife', 'social'],
      ['cozy', 'relaxed', 'quiet', 'intimate', 'coffee', 'morning'],
      ['upscale', 'elegant', 'romantic', 'sophisticated', 'dining', 'evening'],
      ['scenic', 'outdoor', 'stylish', 'vibrant', 'sunset', 'drinks'],
      ['bustling', 'diverse', 'foodie', 'cultural', 'shopping', 'afternoon'],
    ];
    
    // Select vibe tags based on hash
    const vibeTags = allVibeTags[hash % allVibeTags.length];
    
    return {
      success: true,
      data: vibeTags,
    };
  } catch (error) {
    console.error('Error extracting vibe tags:', error);
    return {
      success: false,
      error: 'Failed to extract vibe tags',
    };
  }
}

