'use client';

import { useState, useEffect } from 'react';
import { getUserSubscription, SubscriptionRecord, reactivateSubscription, hasUserAcceptedDownsellRecently, getDaysUntilAccessEnds } from '@/services/cancellationService';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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

const InfoIcon = ({ label }: { label: string }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <span
        className="inline-flex items-center justify-center cursor-help"
        aria-label={label}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 text-blue-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <circle cx="12" cy="16" r="1" />
        </svg>
      </span>
    </TooltipTrigger>
    <TooltipContent side="top" align="center">
      <p>{label}</p>
    </TooltipContent>
  </Tooltip>
);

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
        const sub = await getUserSubscription(currentUser.id);
        setSubscription(sub);
        if (sub) {
          const isDisabled = await hasUserAcceptedDownsellRecently(currentUser.id, sub.current_period_end);
          setIsOfferDisabled(isDisabled);
        }
      } catch (error) {
        console.error('Failed to fetch subscription:', error);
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
    const imageUrl = '/empire-state-compressed.jpg';
    
    // Create a new Image object to preload the image
    const img = new Image();
    img.src = imageUrl;
    
    // Optional: Handle load success/error
    img.onload = () => {};
    img.onerror = () => {
      console.warn('Failed to preload modal image');
    };
  }, []);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    // Simulate sign out delay
    setTimeout(() => {
      setIsSigningOut(false);
    }, 1000);
  };

  const handleClose = () => {
  };

  const handleContactSupport = () => {
  };

  const handleUpdatePaymentMethod = () => {
  };

  const handleViewBillingHistory = () => {
  };

  const handleCancelSubscription = () => {
    setIsCancellationModalOpen(true);
  };

  const handleModalClose = (options?: { shouldRefresh?: boolean }) => {
    setIsCancellationModalOpen(false);
    if (options?.shouldRefresh) {
      refreshSubscription();
    }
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

        </div>
      </div>

      <footer className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <TooltipProvider delayDuration={150}>
          <div className="bg-white shadow rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-blue-900">
            <span className="font-medium">Project links</span>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://github.com/AndrewUlloa/cancel-flow-task-andrew-public"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 underline underline-offset-2"
              >
                GitHub
                <InfoIcon label="View the source code on GitHub" />
              </a>
              <a
                href="https://www.figma.com/design/jPpDD2pXO4LMsyOhKuk6fK/Cancellation-Flow?node-id=0-1&t=gdQA8PSJ8tW1Tpkt-1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 underline underline-offset-2"
              >
                Figma
                <InfoIcon label="Open the cancellation flow design in Figma" />
              </a>
              <a
                href="https://github.com/AndrewUlloa/cancel-flow-task-andrew-public/blob/main/READMEupdate.md"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 underline underline-offset-2"
              >
                README
                <InfoIcon label="Read the project overview and notes" />
              </a>
            </div>
          </div>
        </TooltipProvider>
      </footer>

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