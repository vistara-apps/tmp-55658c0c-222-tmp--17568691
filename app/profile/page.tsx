'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import AppHeader from '@/components/AppHeader';
import ProfileForm from '@/components/ProfileForm';
import { getSubscriptionPlans } from '@/lib/api/supabase';
import { SubscriptionPlan } from '@/types';

export default function ProfilePage() {
  const { user, loading, error, isSubscriptionActive } = useUser();
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState<boolean>(true);

  useEffect(() => {
    async function loadSubscriptionPlans() {
      setLoadingPlans(true);
      try {
        const plans = await getSubscriptionPlans();
        setSubscriptionPlans(plans);
      } catch (err) {
        console.error('Error loading subscription plans:', err);
      } finally {
        setLoadingPlans(false);
      }
    }

    loadSubscriptionPlans();
  }, []);

  if (loading) {
    return (
      <div className="container py-8">
        <AppHeader />
        <div className="mt-8 p-6 bg-surface rounded-lg shadow-card">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-10 bg-gray-200 rounded w-1/3 mt-4"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <AppHeader />
        <div className="mt-8 p-6 bg-red-50 text-red-700 rounded-lg shadow-card">
          <h2 className="text-heading mb-2">Error Loading Profile</h2>
          <p className="text-body">{error.message}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary text-white rounded-md"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container py-8">
        <AppHeader />
        <div className="mt-8 p-6 bg-surface rounded-lg shadow-card text-center">
          <h2 className="text-heading mb-2">Connect Your Wallet</h2>
          <p className="text-body mb-4">Please connect your wallet to view and manage your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <AppHeader />
      
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="p-6 bg-surface rounded-lg shadow-card">
            <h2 className="text-heading mb-6">Your Profile</h2>
            <ProfileForm user={user} />
          </div>
          
          <div className="mt-8 p-6 bg-surface rounded-lg shadow-card">
            <h2 className="text-heading mb-4">Saved Locations</h2>
            {user.saved_locations.length === 0 ? (
              <p className="text-body text-gray-500">You haven't saved any locations yet.</p>
            ) : (
              <p className="text-body mb-2">You have saved {user.saved_locations.length} locations.</p>
              // In a real implementation, we would fetch and display the saved locations here
            )}
          </div>
        </div>
        
        <div className="md:col-span-1">
          <div className="p-6 bg-surface rounded-lg shadow-card">
            <h2 className="text-heading mb-4">Subscription</h2>
            
            <div className="mb-4">
              <p className="text-body font-medium">Current Plan:</p>
              <p className="text-lg font-bold capitalize">{user.subscription_tier || 'Free'}</p>
              
              {user.subscription_tier === 'premium' && (
                <div className="mt-2">
                  <p className="text-sm">
                    Status: <span className={isSubscriptionActive ? 'text-green-600' : 'text-red-600'}>
                      {isSubscriptionActive ? 'Active' : 'Expired'}
                    </span>
                  </p>
                  
                  {user.subscription_expiry && (
                    <p className="text-sm">
                      Expires: {new Date(user.subscription_expiry).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}
            </div>
            
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4">Available Plans</h3>
              
              {loadingPlans ? (
                <div className="animate-pulse">
                  <div className="h-20 bg-gray-200 rounded mb-4"></div>
                  <div className="h-20 bg-gray-200 rounded"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {subscriptionPlans.map((plan) => (
                    <div 
                      key={plan.id}
                      className={`p-4 border rounded-md ${
                        plan.is_popular ? 'border-accent bg-accent bg-opacity-5' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-bold">{plan.name}</h4>
                        {plan.is_popular && (
                          <span className="px-2 py-1 bg-accent text-white text-xs rounded-full">
                            Popular
                          </span>
                        )}
                      </div>
                      
                      <p className="text-xl font-bold mb-2">
                        ${plan.price}{' '}
                        <span className="text-sm font-normal text-gray-500">
                          /{plan.interval}
                        </span>
                      </p>
                      
                      <ul className="text-sm space-y-1 mb-4">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-center">
                            <svg className="w-4 h-4 text-accent mr-2" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      
                      <button 
                        className={`w-full py-2 rounded-md ${
                          user.subscription_tier === plan.name.toLowerCase()
                            ? 'bg-gray-200 text-gray-700 cursor-not-allowed'
                            : 'bg-primary text-white'
                        }`}
                        disabled={user.subscription_tier === plan.name.toLowerCase()}
                      >
                        {user.subscription_tier === plan.name.toLowerCase()
                          ? 'Current Plan'
                          : 'Subscribe'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

