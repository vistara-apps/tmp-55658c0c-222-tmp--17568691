import { NextRequest, NextResponse } from 'next/server';
import { getRecommendations } from '@/lib/api/supabase';
import { generateRecommendations, getPersonalizedRecommendations } from '@/lib/recommendation-engine';
import { getUserData } from '@/lib/auth';
import { isSubscriptionActive } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const lat = parseFloat(searchParams.get('lat') || '37.7749');
    const lng = parseFloat(searchParams.get('lng') || '-122.4194');
    const radius = parseFloat(searchParams.get('radius') || '10');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const userId = searchParams.get('userId');
    const vibeTags = searchParams.get('vibeTags')?.split(',') || [];
    const minTrendScore = parseInt(searchParams.get('minTrendScore') || '0');
    const refresh = searchParams.get('refresh') === 'true';

    // Check if we need to generate new recommendations
    if (refresh) {
      const newRecommendations = await generateRecommendations(
        { lat, lng },
        radius,
        limit
      );

      return NextResponse.json({
        success: true,
        data: newRecommendations,
        count: newRecommendations.length,
      });
    }

    // If userId is provided, get personalized recommendations
    if (userId) {
      const user = await getUserData(userId);
      
      if (!user) {
        return NextResponse.json({
          success: false,
          error: 'User not found',
        }, { status: 404 });
      }

      // Check if user has premium subscription for personalized recommendations
      const isPremium = user.subscription_tier === 'premium' && await isSubscriptionActive(userId);
      
      if (isPremium) {
        const personalizedRecommendations = await getPersonalizedRecommendations(
          user,
          { lat, lng },
          limit
        );

        return NextResponse.json({
          success: true,
          data: personalizedRecommendations,
          count: personalizedRecommendations.length,
          isPremium: true,
        });
      }
    }

    // Get regular recommendations
    const recommendations = await getRecommendations({
      limit,
      offset,
      vibe_tags: vibeTags.length > 0 ? vibeTags : undefined,
      min_trend_score: minTrendScore > 0 ? minTrendScore : undefined,
      user_id: userId || undefined,
      location: { lat, lng, radius },
    });

    return NextResponse.json({
      success: true,
      data: recommendations,
      count: recommendations.length,
    });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch recommendations',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { lat, lng, radius = 10, limit = 20 } = await request.json();

    if (!lat || !lng) {
      return NextResponse.json({
        success: false,
        error: 'Latitude and longitude are required',
      }, { status: 400 });
    }

    // Generate new recommendations
    const newRecommendations = await generateRecommendations(
      { lat, lng },
      radius,
      limit
    );

    return NextResponse.json({
      success: true,
      data: newRecommendations,
      count: newRecommendations.length,
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to generate recommendations',
    }, { status: 500 });
  }
}

