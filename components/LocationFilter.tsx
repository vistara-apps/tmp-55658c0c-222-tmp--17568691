'use client';

import { useState, useEffect } from 'react';
import { getUserLocation } from '@/lib/geolocation';

interface LocationFilterProps {
  onLocationChange: (location: { lat: number; lng: number }) => void;
  onRadiusChange: (radius: number) => void;
  initialLocation?: { lat: number; lng: number };
  initialRadius?: number;
}

export default function LocationFilter({
  onLocationChange,
  onRadiusChange,
  initialLocation,
  initialRadius = 10,
}: LocationFilterProps) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(initialLocation || null);
  const [radius, setRadius] = useState<number>(initialRadius);
  const [locationName, setLocationName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Get user's current location on mount
  useEffect(() => {
    if (!initialLocation) {
      handleGetCurrentLocation();
    }
  }, [initialLocation]);

  // Handle getting current location
  const handleGetCurrentLocation = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const userLocation = await getUserLocation();
      setLocation(userLocation);
      onLocationChange(userLocation);
      
      // Try to get location name from coordinates
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${userLocation.lat},${userLocation.lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
        );
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
          // Find locality or neighborhood
          const locality = data.results.find((result: any) =>
            result.types.includes('locality') || 
            result.types.includes('neighborhood') ||
            result.types.includes('sublocality')
          );
          
          if (locality) {
            setLocationName(locality.formatted_address);
          } else {
            setLocationName(data.results[0].formatted_address);
          }
        }
      } catch (err) {
        console.error('Error getting location name:', err);
      }
    } catch (err) {
      console.error('Error getting current location:', err);
      setError('Could not get your current location. Please allow location access or enter a location manually.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle radius change
  const handleRadiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRadius = parseInt(e.target.value);
    setRadius(newRadius);
    onRadiusChange(newRadius);
  };

  // Handle location search
  const handleLocationSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!locationName.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(locationName)}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}`
      );
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        const { lat, lng } = data.results[0].geometry.location;
        const newLocation = { lat, lng };
        
        setLocation(newLocation);
        onLocationChange(newLocation);
        setLocationName(data.results[0].formatted_address);
      } else {
        setError('Location not found. Please try a different search term.');
      }
    } catch (err) {
      console.error('Error searching location:', err);
      setError('Error searching for location. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-surface p-4 rounded-lg shadow-card">
      <h3 className="text-heading mb-4">Location Settings</h3>
      
      <form onSubmit={handleLocationSearch} className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="Enter location"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-white rounded-md"
            disabled={isLoading}
          >
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>
      
      <button
        onClick={handleGetCurrentLocation}
        className="w-full mb-4 px-4 py-2 bg-gray-100 text-gray-800 rounded-md flex items-center justify-center gap-2 hover:bg-gray-200"
        disabled={isLoading}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        {isLoading ? 'Getting location...' : 'Use my current location'}
      </button>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}
      
      <div className="mb-2">
        <label htmlFor="radius" className="block text-sm font-medium text-gray-700 mb-1">
          Search radius: {radius} km
        </label>
        <input
          type="range"
          id="radius"
          min="1"
          max="50"
          value={radius}
          onChange={handleRadiusChange}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>1km</span>
          <span>25km</span>
          <span>50km</span>
        </div>
      </div>
      
      {location && (
        <div className="text-xs text-gray-500 mt-4">
          Current coordinates: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </div>
      )}
    </div>
  );
}

