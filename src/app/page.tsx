'use client';

import { useState, useEffect } from 'react';
import { getUserSubscription, SubscriptionRecord, reactivateSubscription, hasUserAcceptedDownsellRecently, getDaysUntilAccessEnds } from '@/services/cancellationService';

// Components
import Header from '@/components/profile/Header';
import ProfileCard from '@/components/profile/ProfileCard';
import ContactSupport from '@/components/profile/ContactSupport';
import SubscriptionManagement from '@/components/profile/SubscriptionManagement';
import CancellationSurveyModal from '@/components/cancellation/CancellationSurveyModal';

// Helper to determine A/B variant for dev switcher
const simpleHash = (s: string): number => {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    const char = s.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash;
};

const usersRaw = [
  { email: 'dylan@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440001' },
  { email: 'mihailo@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440002' },
  { email: 'andrew@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440003' },
  { email: 'alex@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440004' },
  { email: 'jessica@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440005' },
  { email: 'chris@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440006' },
  { email: 'samantha@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440007' },
  { email: 'ryan@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440008' },
  { email: 'emily@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440009' },
  { email: 'brandon@migratemate.com', id: '550e8400-e29b-41d4-a716-446655440010' },
];

const users = usersRaw.map(user => {
  const hash = simpleHash(user.id);
  const variant = hash % 2 === 0 ? 'A' : 'B';
  return { ...user, variant };
});

export default function ProfilePage() {
  // Add these logs at the top of the component
  console.log('Vercel Environment:', process.env.VERCEL_ENV); // This will show 'production' or 'preview'
  console.log('Supabase URL Loaded:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('Supabase Key Loaded (first 10 chars):', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 10));

  const [loading, setLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isCancellationModalOpen, setIsCancellationModalOpen] = useState(false);
  const [subscription, setSubscription] = useState<SubscriptionRecord | null>(null);
  const [isOfferDisabled, setIsOfferDisabled] = useState(false);
  const [currentUser, setCurrentUser] = useState(users.find(u => u.id === '550e8400-e29b-41d4-a716-446655440003') || users[0]); // Default to Andrew
  const [isReactivating, setIsReactivating] = useState(false);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        console.log('Fetching subscription for user:', currentUser.id);
        const sub = await getUserSubscription(currentUser.id);
        console.log('Subscription data received:', sub);
        setSubscription(sub);
        if (sub) {
          const isDisabled = await hasUserAcceptedDownsellRecently(currentUser.id, sub.current_period_end);
          setIsOfferDisabled(isDisabled);
        }
      } catch (error) {
        console.error('Failed to fetch subscription:', error);
        // For demo purposes, set a fallback subscription when Supabase fails
        const fallbackSubscription = {
          id: 'demo-subscription-' + currentUser.id.slice(-4),
          user_id: currentUser.id,
          monthly_price: 25,
          original_monthly_price: 25,
          status: 'active' as const,
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        console.log('Using fallback subscription data:', fallbackSubscription);
        setSubscription(fallbackSubscription);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [currentUser]);

  const handleReactivate = async () => {
    if (!subscription || isReactivating) return;
    
    setIsReactivating(true);
    try {
      await reactivateSubscription(subscription.id);
      await refreshSubscription();
      console.log('Subscription reactivated successfully');
    } catch (error) {
      console.error('Failed to reactivate subscription:', error);
      // You could add a toast notification here for better UX
    } finally {
      setIsReactivating(false);
    }
  };

  const refreshSubscription = async () => {
    setLoading(true);
    try {
      const sub = await getUserSubscription(currentUser.id);
      setSubscription(sub);
      if (sub) {
        const isDisabled = await hasUserAcceptedDownsellRecently(currentUser.id, sub.current_period_end);
        setIsOfferDisabled(isDisabled);
      }
    } catch (error) {
      console.error('Failed to refresh subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate days remaining for cancelled subscriptions
  const daysRemaining = subscription?.status === 'pending_cancellation' && subscription.current_period_end 
    ? getDaysUntilAccessEnds(subscription.current_period_end)
    : undefined;

  // Preload images used in the cancellation modal to avoid loading delays
  useEffect(() => {
    const imageUrl = 'https://gb4pqrhxyr1ffqke.public.blob.vercel-storage.com/empire-state-compressed.jpg';
    
    // Create a new Image object to preload the image
    const img = new Image();
    img.src = imageUrl;
    
    // Optional: Handle load success/error
    img.onload = () => {
      console.log('Modal image preloaded successfully');
    };
    img.onerror = () => {
      console.warn('Failed to preload modal image');
    };
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    // Simulate sign out delay
    setTimeout(() => {
      console.log('User signed out');
      setIsSigningOut(false);
    }, 1000);
  };

  const handleClose = () => {
    console.log('Navigate to jobs');
  };

  const handleContactSupport = () => {
    console.log('Support contact clicked');
  };

  const handleUpdatePaymentMethod = () => {
    console.log('Update card clicked');
  };

  const handleViewBillingHistory = () => {
    console.log('Invoice history clicked');
  };

  const handleCancelSubscription = () => {
    setIsCancellationModalOpen(true);
  };

  const handleModalClose = () => {
    setIsCancellationModalOpen(false);
    refreshSubscription();
  };

  const handleModalBack = () => {
    // For step 1, back action closes the modal
    setIsCancellationModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <label htmlFor="user-switcher" className="block text-sm font-medium text-blue-800 mb-2">
            Switch User:
          </label>
          <select
            id="user-switcher"
            value={currentUser.id}
            onChange={(e) => {
              const user = users.find(u => u.id === e.target.value);
              if (user) setCurrentUser(user);
            }}
            className="w-full p-2 border border-blue-300 text-black rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
          >
            {users.map(user => (
              <option key={user.id} value={user.id}>
                (Variant {user.variant}) {user.email}
              </option>
            ))}
          </select>
          
          {/* Debug info */}
          <div className="mt-2 text-xs text-blue-600">
            <div>Supabase URL: {process.env.NEXT_PUBLIC_SUPABASE_URL ? '✅ Set' : '❌ Missing'}</div>
            <div>Supabase Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing'}</div>
            <div>Subscription Status: {loading ? 'Loading...' : subscription ? subscription.status : 'No data'}</div>
          </div>
        </div>
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <Header
            onBackToJobs={handleClose}
            onSignOut={handleSignOut}
            isSigningOut={isSigningOut}
          />
          
          <ProfileCard
            email={currentUser.email}
            subscriptionData={{
              status: subscription?.status || 'inactive',
              isTrialSubscription: false,
              cancelAtPeriodEnd: subscription?.status === 'pending_cancellation',
              currentPeriodEnd: subscription?.current_period_end,
              monthlyPrice: subscription?.monthly_price || 0,
            }}
            onReactivate={isReactivating ? undefined : handleReactivate}
            daysRemaining={daysRemaining}
            isReactivating={isReactivating}
            loading={loading}
          />
          
          <ContactSupport
            onContactSupport={handleContactSupport}
          />

          <SubscriptionManagement
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
            onViewBillingHistory={handleViewBillingHistory}
            onCancelSubscription={handleCancelSubscription}
            isSubscriptionActive={subscription?.status === 'active'}
            isCancelled={subscription?.status === 'pending_cancellation'}
          />

          {process.env.NODE_ENV === 'development' && subscription && subscription.status !== 'active' && (
            <div className="px-6 py-4">
              <button
                onClick={handleReactivate}
                disabled={isReactivating}
                className="w-full bg-yellow-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-yellow-600 disabled:bg-yellow-300 disabled:cursor-not-allowed transition-colors"
              >
                {isReactivating ? 'Reactivating...' : '(Dev) Reset Subscription to Active'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cancellation Survey Modal */}
      {subscription && (
        <CancellationSurveyModal
          isOpen={isCancellationModalOpen}
          onClose={handleModalClose}
          onBack={handleModalBack}
          userId={currentUser.id}
          subscriptionId={subscription.id}
          monthlyPrice={subscription.monthly_price}
          currentPeriodEnd={subscription.current_period_end}
          isOfferDisabled={isOfferDisabled}
        />
      )}
    </div>
  );
}