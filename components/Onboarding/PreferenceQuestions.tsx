'use client';

import { useState, useEffect } from 'react';
import { extractUserPreferencesFromSocialData } from '@/lib/vibe-matching';

interface PreferenceQuestionsProps {
  initialPreferences: string[];
  socialData: string;
  onPreferenceSelect: (preferences: string[]) => void;
  onBack: () => void;
  onComplete: () => void;
  loading: boolean;
}

export default function PreferenceQuestions({
  initialPreferences,
  socialData,
  onPreferenceSelect,
  onBack,
  onComplete,
  loading,
}: PreferenceQuestionsProps) {
  const [preferences, setPreferences] = useState<string[]>(initialPreferences);
  const [customPreference, setCustomPreference] = useState<string>('');
  const [suggestedPreferences, setSuggestedPreferences] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState<boolean>(false);
  
  // Common vibe categories
  const vibeCategories = [
    {
      name: 'Atmosphere',
      tags: ['cozy', 'lively', 'quiet', 'trendy', 'upscale', 'casual', 'romantic', 'intimate', 'social'],
    },
    {
      name: 'Activities',
      tags: ['dining', 'dancing', 'live music', 'art', 'shopping', 'outdoor', 'sports', 'games', 'reading'],
    },
    {
      name: 'Time of Day',
      tags: ['morning', 'afternoon', 'evening', 'late night', 'brunch', 'happy hour', 'dinner', 'weekend'],
    },
    {
      name: 'Venue Types',
      tags: ['cafe', 'restaurant', 'bar', 'club', 'park', 'museum', 'gallery', 'theater', 'market', 'bookstore'],
    },
  ];
  
  // Extract preferences from social data
  useEffect(() => {
    if (socialData) {
      setLoadingSuggestions(true);
      
      // In a real implementation, this would call the API
      // For now, we'll simulate it with a timeout
      setTimeout(async () => {
        try {
          // Extract preferences from social data
          const extractedPreferences = await extractUserPreferencesFromSocialData(socialData);
          
          if (extractedPreferences.length > 0) {
            setSuggestedPreferences(extractedPreferences);
            
            // Add suggested preferences to selected preferences if not already selected
            const newPreferences = [...preferences];
            extractedPreferences.forEach(pref => {
              if (!newPreferences.includes(pref)) {
                newPreferences.push(pref);
              }
            });
            
            setPreferences(newPreferences);
            onPreferenceSelect(newPreferences);
          }
        } catch (err) {
          console.error('Error extracting preferences:', err);
        } finally {
          setLoadingSuggestions(false);
        }
      }, 1000);
    }
  }, [socialData]);
  
  // Toggle preference selection
  const togglePreference = (preference: string) => {
    setPreferences(prev => {
      if (prev.includes(preference)) {
        const newPreferences = prev.filter(p => p !== preference);
        onPreferenceSelect(newPreferences);
        return newPreferences;
      } else {
        const newPreferences = [...prev, preference];
        onPreferenceSelect(newPreferences);
        return newPreferences;
      }
    });
  };
  
  // Add custom preference
  const addCustomPreference = () => {
    if (customPreference.trim() && !preferences.includes(customPreference.trim().toLowerCase())) {
      const newPreference = customPreference.trim().toLowerCase();
      const newPreferences = [...preferences, newPreference];
      
      setPreferences(newPreferences);
      onPreferenceSelect(newPreferences);
      setCustomPreference('');
    }
  };

  return (
    <div>
      <h2 className="text-heading mb-4">Select Your Preferences</h2>
      
      {loadingSuggestions ? (
        <div className="mb-6">
          <p className="text-body mb-2">Analyzing your social data to suggest preferences...</p>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-primary animate-pulse"></div>
          </div>
        </div>
      ) : suggestedPreferences.length > 0 ? (
        <div className="mb-6">
          <p className="text-body mb-2">Based on your social activity, we've suggested some preferences:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedPreferences.map(pref => (
              <span
                key={pref}
                className="inline-block px-3 py-1 bg-accent bg-opacity-20 text-accent text-sm rounded-full"
              >
                {pref}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      
      <p className="text-body mb-4">
        Select the vibes and experiences you're interested in discovering:
      </p>
      
      {vibeCategories.map(category => (
        <div key={category.name} className="mb-6">
          <h3 className="text-lg font-medium mb-2">{category.name}</h3>
          <div className="flex flex-wrap gap-2">
            {category.tags.map(tag => (
              <button
                key={tag}
                onClick={() => togglePreference(tag)}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  preferences.includes(tag)
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      ))}
      
      <div className="mb-6">
        <h3 className="text-lg font-medium mb-2">Add Custom Preferences</h3>
        <div className="flex">
          <input
            type="text"
            value={customPreference}
            onChange={(e) => setCustomPreference(e.target.value)}
            placeholder="Enter custom preference"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            onClick={addCustomPreference}
            className="px-4 py-2 bg-primary text-white rounded-r-md"
          >
            Add
          </button>
        </div>
      </div>
      
      {preferences.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-2">Your Selected Preferences:</h3>
          <div className="flex flex-wrap gap-2">
            {preferences.map(pref => (
              <span
                key={pref}
                className="inline-flex items-center px-3 py-1 bg-primary text-white text-sm rounded-full"
              >
                {pref}
                <button
                  onClick={() => togglePreference(pref)}
                  className="ml-1 focus:outline-none"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
      
      <div className="flex justify-between">
        <button
          onClick={onBack}
          className="px-6 py-2 bg-gray-100 text-gray-800 rounded-md"
          disabled={loading}
        >
          Back
        </button>
        <button
          onClick={onComplete}
          className={`px-6 py-2 bg-primary text-white rounded-md ${
            loading ? 'opacity-70 cursor-not-allowed' : ''
          }`}
          disabled={loading || preferences.length === 0}
        >
          {loading ? 'Saving...' : 'Complete'}
        </button>
      </div>
    </div>
  );
}

