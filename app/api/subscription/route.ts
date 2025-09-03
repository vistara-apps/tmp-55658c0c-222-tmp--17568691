import { NextRequest, NextResponse } from 'next/server';
import { subscribeToPlan, cancelSubscription } from '@/lib/subscription';
import { getUserData } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { userId, planId } = await request.json();
    
    if (!userId || !planId) {
      return NextResponse.json({
        success: false,
        error: 'User ID and plan ID are required',
      }, { status: 400 });
    }
    
    // Check if user exists
    const user = await getUserData(userId);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found',
      }, { status: 404 });
    }
    
    // Subscribe user to plan
    const success = await subscribeToPlan(userId, planId);
    
    if (!success) {
      return NextResponse.json({
        success: false,
        error: 'Failed to subscribe to plan',
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      message: 'Subscription updated successfully',
    });
  } catch (error) {
    console.error('Error subscribing to plan:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to process subscription',
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({
        success: false,
        error: 'User ID is required',
      }, { status: 400 });
    }
    
    // Check if user exists
    const user = await getUserData(userId);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found',
      }, { status: 404 });
    }
    
    // Cancel subscription
    const success = await cancelSubscription(userId);
    
    if (!success) {
      return NextResponse.json({
        success: false,
        error: 'Failed to cancel subscription',
      }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      message: 'Subscription cancelled successfully',
    });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Failed to cancel subscription',
    }, { status: 500 });
  }
}

