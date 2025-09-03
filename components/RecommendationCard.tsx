'use client';

    import { useState } from 'react';

    interface Recommendation {
      recommendationId: string;
      title: string;
      description: string;
      venue_name: string;
      image_url: string;
      location: { lat: number; lng: number };
      social_media_url: string;
      trend_score: number;
      vibe_tags: string[];
      video_url?: string;
      timestamp: string;
    }

    interface Props {
      recommendation: Recommendation;
      onSelect: () => void;
      isExpanded: boolean;
      children: React.ReactNode;
    }

    export default function RecommendationCard({ recommendation, onSelect, isExpanded, children }: Props) {
      return (
        <div className="bg-surface shadow-card rounded-lg overflow-hidden cursor-pointer" onClick={onSelect}>
          <img src={recommendation.image_url} alt={recommendation.title} className="w-full h-48 object-cover" />
          <div className="p-4">
            <h3 className="text-heading">{recommendation.title}</h3>
            <p className="text-body">{recommendation.description}</p>
            {isExpanded && children}
          </div>
        </div>
      );
    }
