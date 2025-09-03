'use client';

import { useState } from 'react';
import { User } from '@/types';
import { useUser } from '@/contexts/UserContext';
import SocialConnector from './SocialConnector';
import PreferenceQuestions from './PreferenceQuestions';

interface OnboardingWizardProps {
  onComplete: () => void;
}

export default function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { user, updatePreferences, refreshUserData } = useUser();
  const [step, setStep] = useState<number>(1);
  const [preferences, setPreferences] = useState<string[]>(user?.preferences || []);
  const [socialData, setSocialData] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Total number of steps in the onboarding process
  const totalSteps = 3;

  // Handle next step
  const handleNextStep = () => {
    setStep(prev => Math.min(prev + 1, totalSteps));
  };

  // Handle previous step
  const handlePrevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  // Handle social connection
  const handleSocialConnect = (platform: string, data: string) => {
    setSocialData(data);
    handleNextStep();
  };

  // Handle preference selection
  const handlePreferenceSelect = (selectedPreferences: string[]) => {
    setPreferences(selectedPreferences);
  };

  // Handle onboarding completion
  const handleComplete = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Update user preferences
      const success = await updatePreferences(preferences);
      
      if (success) {
        // Refresh user data to get the updated preferences
        await refreshUserData();
        onComplete();
      } else {
        setError('Failed to save preferences. Please try again.');
      }
    } catch (err) {
      console.error('Error completing onboarding:', err);
      setError('An error occurred while completing onboarding.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface rounded-lg shadow-card overflow-hidden">
      {/* Progress bar */}
      <div className="w-full h-2 bg-gray-200">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${(step / totalSteps) * 100}%` }}
        ></div>
      </div>
      
      <div className="p-6">
        {/* Step 1: Welcome */}
        {step === 1 && (
          <div>
            <h2 className="text-heading mb-4">Welcome to VibeFinder!</h2>
            <p className="text-body mb-6">
              Let's personalize your experience to help you discover the best trending spots that match your vibe.
              This will only take a minute!
            </p>
            <p className="text-body mb-6">
              We'll ask you a few questions about your preferences and interests.
              You can also connect your social accounts to get even more personalized recommendations.
            </p>
            <div className="flex justify-end">
              <button
                onClick={handleNextStep}
                className="px-6 py-2 bg-primary text-white rounded-md"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
        
        {/* Step 2: Social Connection */}
        {step === 2 && (
          <SocialConnector
            onConnect={handleSocialConnect}
            onSkip={handleNextStep}
            onBack={handlePrevStep}
          />
        )}
        
        {/* Step 3: Preference Questions */}
        {step === 3 && (
          <PreferenceQuestions
            initialPreferences={preferences}
            socialData={socialData}
            onPreferenceSelect={handlePreferenceSelect}
            onBack={handlePrevStep}
            onComplete={handleComplete}
            loading={loading}
          />
        )}
        
        {/* Error message */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-md">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}

