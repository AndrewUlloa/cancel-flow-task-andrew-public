'use client';

import { useState } from 'react';

// Components
import Header from '@/components/profile/Header';
import ProfileCard from '@/components/profile/ProfileCard';
import ContactSupport from '@/components/profile/ContactSupport';
import SubscriptionManagement from '@/components/profile/SubscriptionManagement';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';

// Mock user data for UI display
const mockUser = {
  email: 'user@example.com',
  id: '1'
};

// Mock subscription data for UI display
const mockSubscriptionData = {
  status: 'active',
  isTrialSubscription: false,
  cancelAtPeriodEnd: false,
  currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
  monthlyPrice: 25,
  isUCStudent: false,
  hasManagedAccess: false,
  managedOrganization: null,
  downsellAccepted: false
};

export default function ProfilePage() {
  const [loading] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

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
    console.log('Cancel subscription clicked - this will open the cancellation flow modal');
    // TODO: This will open the cancellation modal when implemented
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <Header
            onBackToJobs={handleClose}
            onSignOut={handleSignOut}
            isSigningOut={isSigningOut}
          />
          
          <ProfileCard
            email={mockUser.email}
            subscriptionData={mockSubscriptionData}
          />
          
          <ContactSupport
            onContactSupport={handleContactSupport}
          />

          <SubscriptionManagement
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
            onViewBillingHistory={handleViewBillingHistory}
            onCancelSubscription={handleCancelSubscription}
          />
        </div>
      </div>
    </div>
  );
}