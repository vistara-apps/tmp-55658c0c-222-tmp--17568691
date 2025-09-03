import { NextRequest, NextResponse } from 'next/server';
import { getRecommendations } from '@/lib/api/supabase';
import { geocodeAddress } from '@/lib/api/google-maps';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');
    const lat = parseFloat(searchParams.get('lat') || '37.7749');
    const lng = parseFloat(searchParams.get('lng') || '-122.4194');
    const radius = parseFloat(searchParams.get('radius') || '10');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    if (!query) {
      return NextResponse.json({
        success: false,
        error: 'Search query is required',
      }, { status: 400 });
    }
    
    // First, try to geocode the query as a location
    const geocodeResult = await geocodeAddress(query);
    
    // If geocoding is successful, search for recommendations near that location
    if (geocodeResult.data) {
      const { latitude, longitude } = geocodeResult.data;
      
      const recommendations = await getRecommendations({
        location: {
          lat: latitude,
          lng: longitude,
          radius,
        },
        limit,
      });
      
      return NextResponse.json({
        success: true,
        data: recommendations,
        count: recommendations.length,
        location: {
          lat: latitude,
          lng: longitude,
          address: geocodeResult.data.address,
        },
      });
    }
    
    // If geocoding fails, search for recommendations by text
    // This would typically involve a full-text search in the database
    // For now, we'll just filter recommendations by vibe tags or description
    const allRecommendations = await getRecommendations({
      location: { lat, lng, radius },
      limit: 100, // Get more to filter from
    });
    
    const filteredRecommendations = allRecommendations.filter(rec => {
      const lowerQuery = query.toLowerCase();
      
      // Check if query matches any vibe tag
      if (rec.vibe_tags.some(tag => tag.toLowerCase().includes(lowerQuery))) {
        return true;
      }
      
      // Check if query matches venue name
      if (rec.venue_name.toLowerCase().includes(lowerQuery)) {
        return true;
      }
      
      // Check if query matches description
      if (rec.description.toLowerCase().includes(lowerQuery)) {
        return true;
      }
      
      // Check if query matches title
      if (rec.title.toLowerCase().includes(lowerQuery)) {
        return true;
      }
      
      return false;
    }).slice(0, limit);
    
    return NextResponse.json({
      success: true,
      data: filteredRecommendations,
      count: filteredRecommendations.length,
    });
  } catch (error) {
    console.error('Error searching:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to perform search',
    }, { status: 500 });
  }
}

