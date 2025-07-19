import React from 'react';

interface SubscriptionData {
  status: string;
  isTrialSubscription: boolean;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd?: string;
  monthlyPrice: number;
}

interface ProfileCardProps {
  email: string;
  subscriptionData: SubscriptionData;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ email, subscriptionData }) => {
  const isActive = subscriptionData.status === 'active' && !subscriptionData.isTrialSubscription;
  const isCancelled = subscriptionData.cancelAtPeriodEnd;

  return (
    <div className="px-6 py-6 border-b border-gray-200">
      <h2 className="text-lg font-medium text-gray-900 mb-4">Account Information</h2>
      <div className="space-y-3">
        <div>
          <p className="text-sm font-medium text-gray-500">Email</p>
          <p className="mt-1 text-md text-gray-900">{email}</p>
        </div>
        <div className="pt-2 space-y-3">
          {/* Subscription Status */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900">Subscription status</p>
            </div>
            <div className="flex items-center space-x-2">
              {isActive && !isCancelled && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200">
                  Active
                </span>
              )}
              {isCancelled && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-orange-50 text-orange-700 border border-orange-200">
                  Cancelled
                </span>
              )}
            </div>
          </div>

          {/* Next Payment or Access Until */}
          {isActive && subscriptionData.currentPeriodEnd && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-900">
                  {isCancelled ? 'Access until' : 'Next payment'}
                </p>
              </div>
              <p className="text-sm font-medium text-gray-900">
                {new Date(subscriptionData.currentPeriodEnd).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          )}

          {/* Cancellation Notice */}
          {isCancelled && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-orange-800">Your subscription has been cancelled</p>
                  <p className="text-sm text-orange-700 mt-1">
                    You&apos;ll continue to have full access until {subscriptionData.currentPeriodEnd && new Date(subscriptionData.currentPeriodEnd).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileCard; 