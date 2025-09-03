'use client';

import { useState } from 'react';
import { useUser } from '@/contexts/UserContext';
import { User } from '@/types';
import { upsertUser } from '@/lib/api/supabase';

interface ProfileFormProps {
  user: User;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const { refreshUserData } = useUser();
  const [formData, setFormData] = useState({
    display_name: user.display_name || '',
    email: user.email || '',
  });
  const [preferences, setPreferences] = useState<string[]>(user.preferences || []);
  const [customPreference, setCustomPreference] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Common vibe tags for selection
  const commonVibeTags = [
    'cozy', 'lively', 'quiet', 'trendy', 'upscale', 'casual', 'romantic', 'family-friendly',
    'outdoor', 'artistic', 'hipster', 'energetic', 'relaxed', 'intimate', 'social',
    'foodie', 'music', 'nature', 'sports', 'cultural', 'nightlife', 'morning', 'afternoon',
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const togglePreference = (preference: string) => {
    setPreferences(prev => {
      if (prev.includes(preference)) {
        return prev.filter(p => p !== preference);
      } else {
        return [...prev, preference];
      }
    });
  };

  const addCustomPreference = () => {
    if (customPreference.trim() && !preferences.includes(customPreference.trim().toLowerCase())) {
      setPreferences(prev => [...prev, customPreference.trim().toLowerCase()]);
      setCustomPreference('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError(null);

    try {
      const updatedUser = await upsertUser({
        userId: user.userId,
        display_name: formData.display_name,
        email: formData.email,
        preferences,
      });

      if (updatedUser) {
        setSuccess(true);
        refreshUserData();
      } else {
        setError('Failed to update profile. Please try again.');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('An error occurred while updating your profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-6">
        <label htmlFor="display_name" className="block text-sm font-medium text-gray-700 mb-1">
          Display Name
        </label>
        <input
          type="text"
          id="display_name"
          name="display_name"
          value={formData.display_name}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Your display name"
        />
      </div>

      <div className="mb-6">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email Address
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="your.email@example.com"
        />
        <p className="mt-1 text-sm text-gray-500">
          We'll use this for important notifications about your account.
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Vibe Preferences
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Select the vibes you're interested in to get personalized recommendations.
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {commonVibeTags.map(tag => (
            <button
              key={tag}
              type="button"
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

        <div className="flex">
          <input
            type="text"
            value={customPreference}
            onChange={(e) => setCustomPreference(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Add custom vibe"
          />
          <button
            type="button"
            onClick={addCustomPreference}
            className="px-4 py-2 bg-primary text-white rounded-r-md"
          >
            Add
          </button>
        </div>

        {preferences.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Your selected preferences:</p>
            <div className="flex flex-wrap gap-2">
              {preferences.map(pref => (
                <span
                  key={pref}
                  className="inline-flex items-center px-3 py-1 bg-primary text-white text-sm rounded-full"
                >
                  {pref}
                  <button
                    type="button"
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
      </div>

      {success && (
        <div className="mb-6 p-3 bg-green-50 text-green-700 rounded-md">
          Profile updated successfully!
        </div>
      )}

      {error && (
        <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className={`px-6 py-2 bg-primary text-white rounded-md ${
          loading ? 'opacity-70 cursor-not-allowed' : ''
        }`}
      >
        {loading ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}

