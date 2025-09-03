'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow, MarkerClusterer } from '@react-google-maps/api';
import { Recommendation } from '@/types';
import MapPin from './MapPin';
import { calculateDistance } from '@/lib/api/google-maps';

interface MapProps {
  recommendations: Recommendation[];
  center: { lat: number; lng: number };
  onMarkerClick: (recommendation: Recommendation) => void;
  selectedRecommendation: Recommendation | null;
  height?: string;
  zoom?: number;
  showInfoWindow?: boolean;
}

export default function Map({
  recommendations,
  center,
  onMarkerClick,
  selectedRecommendation,
  height = '400px',
  zoom = 13,
  showInfoWindow = true,
}: MapProps) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null);
  
  const mapStyles = useMemo(() => ({
    height,
    width: '100%',
  }), [height]);

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting user location:', error);
        }
      );
    }
  }, []);

  // Center map on selected recommendation
  useEffect(() => {
    if (mapInstance && selectedRecommendation) {
      mapInstance.panTo(selectedRecommendation.location);
      mapInstance.setZoom(15);
    }
  }, [selectedRecommendation, mapInstance]);

  // Handle map load
  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMapInstance(map);
  }, []);

  // Calculate distance from user to recommendation
  const getDistanceText = (location: { lat: number; lng: number }) => {
    if (!userLocation) return '';
    
    const distance = calculateDistance(
      userLocation.lat,
      userLocation.lng,
      location.lat,
      location.lng
    );
    
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`;
    }
    
    return `${distance.toFixed(1)}km away`;
  };

  return (
    <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}>
      <GoogleMap
        mapContainerStyle={mapStyles}
        zoom={zoom}
        center={center}
        onLoad={onMapLoad}
        options={{
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
          fullscreenControl: false,
          streetViewControl: false,
          mapTypeControl: false,
        }}
      >
        {/* User location marker */}
        {userLocation && (
          <Marker
            position={userLocation}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#4285F4',
              fillOpacity: 1,
              strokeColor: '#FFFFFF',
              strokeWeight: 2,
            }}
          />
        )}
        
        {/* Recommendation markers */}
        <MarkerClusterer
          options={{
            imagePath: 'https://developers.google.com/maps/documentation/javascript/examples/markerclusterer/m',
            gridSize: 50,
            minimumClusterSize: 3,
          }}
        >
          {(clusterer) => (
            <>
              {recommendations.map((rec) => (
                <MapPin
                  key={rec.recommendationId}
                  recommendation={rec}
                  onClick={() => onMarkerClick(rec)}
                  isActive={selectedRecommendation?.recommendationId === rec.recommendationId}
                  clusterer={clusterer}
                />
              ))}
            </>
          )}
        </MarkerClusterer>
        
        {/* Info window for selected recommendation */}
        {showInfoWindow && selectedRecommendation && (
          <InfoWindow
            position={selectedRecommendation.location}
            onCloseClick={() => onMarkerClick(selectedRecommendation)}
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-bold text-sm">{selectedRecommendation.title}</h3>
              <p className="text-xs text-gray-600 mb-1">{selectedRecommendation.venue_name}</p>
              {userLocation && (
                <p className="text-xs text-gray-500">{getDistanceText(selectedRecommendation.location)}</p>
              )}
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedRecommendation.vibe_tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 bg-accent text-white text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </LoadScript>
  );
}

