'use client';

import { useUser } from '@/contexts/UserContext';
import AppHeader from '@/components/AppHeader';
import SubscriptionPlans from '@/components/SubscriptionPlans';

export default function SubscriptionPage() {
  const { user, loading } = useUser();

  return (
    <div className="container py-8">
      <AppHeader />
      
      <div className="mt-8">
        <h1 className="text-3xl font-bold mb-6">Subscription</h1>
        
        {loading ? (
          <div className="p-6 bg-surface rounded-lg shadow-card">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
              <div className="space-y-4">
                <div className="h-40 bg-gray-200 rounded"></div>
                <div className="h-40 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        ) : !user ? (
          <div className="p-6 bg-surface rounded-lg shadow-card text-center">
            <h2 className="text-xl font-semibold mb-4">Connect Your Wallet</h2>
            <p className="mb-6">Please connect your wallet to view and manage your subscription.</p>
          </div>
        ) : (
          <SubscriptionPlans />
        )}
      </div>
    </div>
  );
}

