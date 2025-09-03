'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { SubscriptionPlan } from '@/types';
import { getAvailablePlans, subscribeToPlan, getSubscriptionDetails } from '@/lib/subscription';

export default function SubscriptionPlans() {
  const { user, refreshUserData } = useUser();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [subscribing, setSubscribing] = useState<boolean>(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Get subscription details
  const subscriptionDetails = getSubscriptionDetails(user);
  
  // Load subscription plans
  useEffect(() => {
    async function loadPlans() {
      setLoading(true);
      try {
        const availablePlans = await getAvailablePlans();
        setPlans(availablePlans);
      } catch (err) {
        console.error('Error loading subscription plans:', err);
        setError('Failed to load subscription plans. Please try again later.');
      } finally {
        setLoading(false);
      }
    }
    
    loadPlans();
  }, []);
  
  // Handle subscription
  const handleSubscribe = async (planId: string) => {
    if (!user) return;
    
    setSubscribing(true);
    setSelectedPlanId(planId);
    setError(null);
    setSuccess(null);
    
    try {
      const success = await subscribeToPlan(user.userId, planId);
      
      if (success) {
        await refreshUserData();
        setSuccess('Subscription updated successfully!');
      } else {
        setError('Failed to update subscription. Please try again.');
      }
    } catch (err) {
      console.error('Error subscribing to plan:', err);
      setError('An error occurred while processing your subscription.');
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-surface rounded-lg shadow-card">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            <div className="h-40 bg-gray-200 rounded"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-surface rounded-lg shadow-card">
      <h2 className="text-heading mb-6">Subscription Plans</h2>
      
      {/* Current subscription */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Current Plan</h3>
        <p className="capitalize font-medium">{subscriptionDetails.tier}</p>
        
        {subscriptionDetails.tier === 'premium' && (
          <div className="mt-2">
            <p className={`text-sm ${subscriptionDetails.isActive ? 'text-green-600' : 'text-red-600'}`}>
              {subscriptionDetails.isActive ? 'Active' : 'Expired'}
            </p>
            
            {subscriptionDetails.expiryDate && (
              <p className="text-sm text-gray-600">
                Expires: {new Date(subscriptionDetails.expiryDate).toLocaleDateString()}
              </p>
            )}
          </div>
        )}
      </div>
      
      {/* Success/Error messages */}
      {success && (
        <div className="mb-6 p-3 bg-green-50 text-green-700 rounded-md">
          {success}
        </div>
      )}
      
      {error && (
        <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {/* Subscription plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`p-6 border rounded-lg ${
              plan.is_popular ? 'border-accent' : 'border-gray-200'
            } ${plan.name.toLowerCase() === subscriptionDetails.tier ? 'bg-gray-50' : ''}`}
          >
            {plan.is_popular && (
              <div className="mb-2">
                <span className="px-2 py-1 bg-accent text-white text-xs rounded-full">
                  Popular
                </span>
              </div>
            )}
            
            <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
            
            <div className="mb-4">
              <span className="text-3xl font-bold">${plan.price}</span>
              <span className="text-gray-500">/{plan.interval}</span>
            </div>
            
            <ul className="mb-6 space-y-2">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            
            <button
              onClick={() => handleSubscribe(plan.id)}
              disabled={subscribing || plan.name.toLowerCase() === subscriptionDetails.tier}
              className={`w-full py-2 rounded-md ${
                subscribing && selectedPlanId === plan.id
                  ? 'bg-gray-300 cursor-not-allowed'
                  : plan.name.toLowerCase() === subscriptionDetails.tier
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-primary text-white hover:bg-primary-dark'
              }`}
            >
              {subscribing && selectedPlanId === plan.id
                ? 'Processing...'
                : plan.name.toLowerCase() === subscriptionDetails.tier
                ? 'Current Plan'
                : `Subscribe to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>
      
      <p className="mt-6 text-sm text-gray-500">
        All subscriptions are billed {plans[0]?.interval}ly. You can cancel anytime from your profile.
        By subscribing, you agree to our terms of service and privacy policy.
      </p>
    </div>
  );
}

