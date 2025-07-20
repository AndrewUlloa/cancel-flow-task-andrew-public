import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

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
  onReactivate?: () => void;
  daysRemaining?: number;
  isReactivating?: boolean;
  loading?: boolean;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ 
  email, 
  subscriptionData, 
  onReactivate, 
  daysRemaining,
  isReactivating = false,
  loading = false
}) => {
  const isActive = subscriptionData.status === 'active' && !subscriptionData.isTrialSubscription;
  const isCancelled = subscriptionData.cancelAtPeriodEnd;
  const formattedPrice = (subscriptionData.monthlyPrice / 100).toFixed(2);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [hasReactivated, setHasReactivated] = useState(false); // Track if user has reactivated

  const handleReactivateClick = async () => {
    if (onReactivate && !isReactivating) {
      setHasReactivated(true); // Enable animations for state transitions
      setShowSuccessAnimation(true);
      await onReactivate();
      // Reset success animation after a delay
      setTimeout(() => setShowSuccessAnimation(false), 2000);
    }
  };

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
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-5 w-5 text-gray-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900">Subscription status</p>
            </div>
            <div className="flex items-center space-x-2">
              {loading ? (
                <div className="h-6 w-20 bg-gray-200 rounded-full animate-pulse" />
              ) : (
                <>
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
                </>
              )}
            </div>
          </div>

          {/* Reactivate Button - Prominent placement for cancelled subscriptions */}
          <AnimatePresence mode="wait">
            {isCancelled && onReactivate && daysRemaining !== undefined && daysRemaining >= 0 && (
              <motion.div
                layout
                key="reactivate-section"
                initial={hasReactivated ? { opacity: 0, scale: 0.95, y: 20 } : false}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={hasReactivated ? { opacity: 0, scale: 0.95, y: -20 } : { opacity: 0 }}
                transition={{ duration: hasReactivated ? 0.4 : 0, ease: 'easeOut' }}
                className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg"
              >
                <div className="text-center space-y-3">
                  <div>
                    <h3 className="text-lg font-semibold text-green-800 mb-1">Want to continue your subscription?{'\u00A0'}</h3>
                    <p className="text-sm text-green-700">
                      Reactivate now to keep your ${formattedPrice}/month price and avoid any setup hassle.
                    </p>
                    <p className={`text-xs font-medium mt-1 ${daysRemaining <= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {daysRemaining === 0 ? 'Last day to reactivate at your current rate.' : `${daysRemaining} days left`}
                    </p>
                  </div>
                  
                  <button
                    onClick={handleReactivateClick}
                    disabled={isReactivating}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 focus:ring-4 focus:ring-green-200 focus:outline-none shadow-lg"
                  >
                    {isReactivating ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Reactivating...</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center space-x-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Reactivate Subscription</span>
                      </div>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next Payment or Access Until */}
          <AnimatePresence mode="wait">
            {(isActive || loading) && (
              <motion.div
                layout
                key="payment-info"
                initial={hasReactivated ? { opacity: 0, x: -20 } : false}
                animate={{ opacity: 1, x: 0 }}
                exit={hasReactivated ? { opacity: 0, x: 20 } : { opacity: 0 }}
                transition={{ duration: hasReactivated ? 0.3 : 0, ease: 'easeOut' }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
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
                {loading ? (
                  <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
                ) : subscriptionData.currentPeriodEnd ? (
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(subscriptionData.currentPeriodEnd).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                ) : (
                  <div className="h-4 w-16 bg-gray-200 rounded" />
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cancellation Notice */}
          <AnimatePresence>
            {isCancelled && (
              <motion.div
                layout
                key="cancellation-notice"
                initial={hasReactivated ? { opacity: 0, scale: 0.95 } : false}
                animate={{ opacity: 1, scale: 1 }}
                exit={hasReactivated ? { opacity: 0, scale: 0.95 } : { opacity: 0 }}
                transition={{ duration: hasReactivated ? 0.3 : 0, ease: 'easeOut' }}
                className="p-4 bg-orange-50 border border-orange-200 rounded-lg"
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-orange-800">
                      Your subscription has been cancelled
                    </p>
                    <p className="text-sm text-orange-700 mt-1">
                      You&apos;ll continue to have full access until {subscriptionData.currentPeriodEnd && new Date(subscriptionData.currentPeriodEnd).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Success Animation */}
      <AnimatePresence>
        {showSuccessAnimation && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="mt-4 p-4 bg-green-500 text-white rounded-lg shadow-lg flex items-center justify-center space-x-3"
          >
            <motion.svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-6 w-6" 
              viewBox="0 0 20 20" 
              fill="currentColor"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ delay: 0.1, duration: 0.5, ease: 'easeOut' }}
            >
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </motion.svg>
            <motion.span 
              className="font-semibold"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              Subscription reactivated successfully!
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfileCard; 