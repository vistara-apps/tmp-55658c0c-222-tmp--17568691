'use client';

import { useState } from 'react';
import { extractUserPreferencesFromSocialData } from '@/lib/vibe-matching';

interface SocialConnectorProps {
  onConnect: (platform: string, data: string) => void;
  onSkip: () => void;
  onBack: () => void;
}

export default function SocialConnector({ onConnect, onSkip, onBack }: SocialConnectorProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Social platforms
  const platforms = [
    {
      id: 'instagram',
      name: 'Instagram',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
        </svg>
      ),
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      ),
    },
    {
      id: 'twitter',
      name: 'Twitter',
      icon: (
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
        </svg>
      ),
    },
  ];
  
  // Mock social connection
  const handleConnect = async (platform: string) => {
    setSelectedPlatform(platform);
    setLoading(true);
    setError(null);
    
    try {
      // In a real implementation, this would open an OAuth flow
      // For now, we'll just simulate a connection with mock data
      
      // Mock social data based on platform
      let mockData = '';
      
      switch (platform) {
        case 'instagram':
          mockData = 'User likes posts about coffee shops, outdoor dining, live music venues, art galleries, and hiking trails. Frequently engages with content about local events and food festivals.';
          break;
        case 'tiktok':
          mockData = 'User watches videos about nightlife, dance clubs, street food, pop-up markets, and trendy restaurants. Follows accounts that showcase urban exploration and hidden gems.';
          break;
        case 'twitter':
          mockData = 'User follows accounts related to craft beer, indie music venues, bookstores, cozy cafes, and cultural events. Often tweets about local community gatherings and food trucks.';
          break;
        default:
          mockData = 'User shows interest in popular local spots, trending venues, and social activities.';
      }
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Pass the mock data to parent component
      onConnect(platform, mockData);
    } catch (err) {
      console.error('Error connecting social account:', err);
      setError('Failed to connect social account. Please try again or skip this step.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-heading mb-4">Connect Your Social Accounts</h2>
      <p className="text-body mb-6">
        Connect your social media accounts to help us understand your preferences better.
        This will allow us to provide more personalized recommendations.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {platforms.map((platform) => (
          <button
            key={platform.id}
            onClick={() => handleConnect(platform.id)}
            disabled={loading}
            className={`p-4 border rounded-lg flex flex-col items-center justify-center gap-2 transition-colors ${
              selectedPlatform === platform.id
                ? 'border-primary text-primary'
                : 'border-gray-200 hover:border-gray-300'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className={`text-${platform.id === 'instagram' ? 'pink-600' : platform.id === 'tiktok' ? 'black' : 'blue-400'}`}>
              {platform.icon}
            </div>
            <span>{platform.name}</span>
            {selectedPlatform === platform.id && loading && (
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            )}
          </button>
        ))}
      </div>
      
      {error && (
        <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      <p className="text-sm text-gray-500 mb-6">
        We only analyze your public activity to understand your preferences.
        We don't post anything to your accounts or access private information.
      </p>
      
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2 bg-gray-100 text-gray-800 rounded-md"
          disabled={loading}
        >
          Back
        </button>
        <button
          onClick={onSkip}
          className="px-6 py-2 bg-gray-100 text-gray-800 rounded-md"
          disabled={loading}
        >
          Skip
        </button>
      </div>
    </div>
  );
}

