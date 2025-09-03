'use client';

    import { useEffect, useState } from 'react';
    import { useAccount } from 'wagmi';
    // @ts-ignore - Ignoring type issues with the Google Maps API
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
    import { createClient } from '@supabase/supabase-js';
    import OpenAI from 'openai';
    import AppHeader from '@/components/AppHeader';
    import RecommendationCard from '@/components/RecommendationCard';
    import VibeTag from '@/components/VibeTag';
    import { IoHeart, IoHeartOutline } from 'react-icons/io5';

    // Mock data for recommendations (replace with real API calls)
    const mockRecommendations = [
      {
        recommendationId: '1',
        title: 'Trendy Coffee Shop',
        description: 'Cozy spot with great vibes and live music.',
        venue_name: 'Cafe Vibes',
        location: { lat: 37.7749, lng: -122.4194 },
        social_media_url: 'https://example.com/video',
        trend_score: 85,
        vibe_tags: ['cozy', 'lively', 'coffee'],
        image_url: 'https://example.com/image.jpg',
        video_url: 'https://example.com/video.mp4',
        timestamp: new Date().toISOString(),
      },
      // Add more mocks as needed
    ];

    const mapStyles = { height: '400px', width: '100%' };

    export default function Home() {
      const { address, isConnected } = useAccount();
      const [recommendations, setRecommendations] = useState(mockRecommendations);
      const [userPreferences, setUserPreferences] = useState<string[]>([]);
      const [onboardingComplete, setOnboardingComplete] = useState(false);
      const [selectedRecommendation, setSelectedRecommendation] = useState<any>(null);
      const [savedLocations, setSavedLocations] = useState<string[]>([]);
      const [center, setCenter] = useState({ lat: 37.7749, lng: -122.4194 }); // Default to SF

      // Supabase client (use env vars in production)
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://example.supabase.co',
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key'
      );

      // OpenAI client
      const openai = new OpenAI({
        apiKey: process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || '',
        baseURL: "https://openrouter.ai/api/v1",
        dangerouslyAllowBrowser: true,
      });

      useEffect(() => {
        if (isConnected && address) {
          fetchUserData();
        }
      }, [isConnected, address]);

      const fetchUserData = async () => {
        try {
          if (!address) return;
          
          const { data: userData } = await supabase.from('User').select('*').eq('userId', address).single();
          if (userData) {
            setUserPreferences(userData.preferences || []);
            setSavedLocations(userData.saved_locations || []);
            setOnboardingComplete(userData.onboarding_complete || false);
          }
          if (!onboardingComplete) {
            // Trigger onboarding
            handleOnboarding();
          }
          fetchRecommendations();
        } catch (error) {
          console.error('Error fetching user data:', error);
          // Continue with default recommendations
          fetchRecommendations();
        }
      };

      const handleOnboarding = async () => {
        // Mock social analysis with OpenAI
        try {
          const completion = await openai.chat.completions.create({
            model: 'google/gemini-2.0-flash-001',
            messages: [{ role: 'user', content: 'Analyze user vibes from social data: likes coffee shops, lively crowds.' }],
          });
          const content = completion.choices[0]?.message?.content;
          if (content) {
            const prefs = content.split(',');
            setUserPreferences(prefs);
            await supabase.from('User').upsert({ userId: address, preferences: prefs, onboarding_complete: true });
            setOnboardingComplete(true);
          } else {
            // Fallback preferences if API fails
            const fallbackPrefs = ['coffee', 'lively', 'cozy'];
            setUserPreferences(fallbackPrefs);
            await supabase.from('User').upsert({ userId: address, preferences: fallbackPrefs, onboarding_complete: true });
            setOnboardingComplete(true);
          }
        } catch (error) {
          console.error('Onboarding error:', error);
          // Fallback preferences if API fails
          const fallbackPrefs = ['coffee', 'lively', 'cozy'];
          setUserPreferences(fallbackPrefs);
          await supabase.from('User').upsert({ userId: address, preferences: fallbackPrefs, onboarding_complete: true });
          setOnboardingComplete(true);
        }
      };

      const fetchRecommendations = async () => {
        // TODO: Integrate real APIs (EnsembleData, SocialKit, OpenAI, Google Maps)
        // For now, use mocks filtered by preferences
        const filtered = mockRecommendations.filter(rec => 
          rec.vibe_tags.some(tag => userPreferences.includes(tag))
        );
        setRecommendations(filtered);
      };

      const handleSave = async (recId: string) => {
        try {
          if (!address) return;
          
          const newSaved = [...savedLocations, recId];
          setSavedLocations(newSaved);
          await supabase.from('User').update({ saved_locations: newSaved }).eq('userId', address);
        } catch (error) {
          console.error('Error saving location:', error);
        }
      };

      return (
        <div className="container py-8">
          <AppHeader />
          {!onboardingComplete && (
            <div className="mb-8 p-4 bg-surface shadow-card rounded-md">
              <h2 className="text-heading">Welcome to VibeFinder!</h2>
              <p className="text-body">Connect your social accounts or answer questions to personalize your vibes.</p>
              <button onClick={handleOnboarding} className="mt-4 px-4 py-2 bg-primary text-white rounded-md">Start Onboarding</button>
            </div>
          )}
          <div className="mb-8">
            {typeof window !== 'undefined' && (
              <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY'}>
                <GoogleMap mapContainerStyle={mapStyles} zoom={13} center={center}>
                  {recommendations.map(rec => (
                    <Marker
                      key={rec.recommendationId}
                      position={rec.location}
                      onClick={() => setSelectedRecommendation(rec)}
                    />
                  ))}
                </GoogleMap>
              </LoadScript>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map(rec => (
              <RecommendationCard
                key={rec.recommendationId}
                recommendation={rec}
                onSelect={() => setSelectedRecommendation(rec)}
                isExpanded={selectedRecommendation?.recommendationId === rec.recommendationId}
              >
                <div className="flex items-center gap-2 mt-4">
                  {rec.vibe_tags.map(tag => <VibeTag key={tag} tag={tag} />)}
                </div>
                <button onClick={() => handleSave(rec.recommendationId)}>
                  {savedLocations.includes(rec.recommendationId) ? <IoHeart /> : <IoHeartOutline />}
                </button>
                {rec.video_url && <video src={rec.video_url} controls className="mt-4 w-full" />}
              </RecommendationCard>
            ))}
          </div>
        </div>
      );
    }
