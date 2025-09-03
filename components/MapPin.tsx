'use client';

import { Marker } from '@react-google-maps/api';
import { Recommendation } from '@/types';

interface MapPinProps {
  recommendation: Recommendation;
  onClick: () => void;
  isActive: boolean;
  clusterer: any;
}

export default function MapPin({ recommendation, onClick, isActive, clusterer }: MapPinProps) {
  // Calculate pin color based on trend score
  const getPinColor = (score: number) => {
    if (score >= 80) return '#FF4500'; // Hot trending (orange-red)
    if (score >= 60) return '#FF8C00'; // Trending (orange)
    if (score >= 40) return '#FFD700'; // Moderately trending (gold)
    return '#32CD32'; // Normal (green)
  };

  // SVG path for custom marker
  const createCustomMarkerIcon = (color: string, isActive: boolean) => {
    const scale = isActive ? 1.2 : 1;
    const strokeWidth = isActive ? 2 : 1;
    
    return {
      path: 'M12,2C8.13,2 5,5.13 5,9c0,5.25 7,13 7,13s7,-7.75 7,-13c0,-3.87 -3.13,-7 -7,-7zM12,11.5c-1.38,0 -2.5,-1.12 -2.5,-2.5s1.12,-2.5 2.5,-2.5 2.5,1.12 2.5,2.5 -1.12,2.5 -2.5,2.5z',
      fillColor: color,
      fillOpacity: 1,
      strokeWeight: strokeWidth,
      strokeColor: '#FFFFFF',
      scale: scale,
      anchor: new google.maps.Point(12, 22),
    };
  };

  const pinColor = getPinColor(recommendation.trend_score);
  const markerIcon = createCustomMarkerIcon(pinColor, isActive);

  return (
    <Marker
      position={recommendation.location}
      onClick={onClick}
      icon={markerIcon}
      clusterer={clusterer}
      animation={isActive ? google.maps.Animation.BOUNCE : undefined}
      zIndex={isActive ? 1000 : undefined}
    />
  );
}

