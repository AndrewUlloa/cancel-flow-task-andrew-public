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
}

const ProfileCard: React.FC<ProfileCardProps> = ({ 
  email, 
  subscriptionData, 
  onReactivate, 
  daysRemaining,
  isReactivating = false 
}) => {
  const isActive = subscriptionData.status === 'active' && !subscriptionData.isTrialSubscription;
  const isCancelled = subscriptionData.cancelAtPeriodEnd;
  const formattedPrice = (subscriptionData.monthlyPrice / 100).toFixed(2);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  const handleReactivateClick = async () => {
    if (onReactivate && !isReactivating) {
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
          <motion.div 
            className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            layout
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <motion.svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  className="h-5 w-5 text-gray-400" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  animate={{ rotate: showSuccessAnimation ? [0, 360] : 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </motion.svg>
              </div>
              <p className="text-sm font-medium text-gray-900">Subscription status</p>
            </div>
            <div className="flex items-center space-x-2">
              <AnimatePresence mode="wait">
                {isActive && !isCancelled && (
                  <motion.span
                    key="active-badge"
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: -20 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-green-50 text-green-700 border border-green-200"
                  >
                    Active
                  </motion.span>
                )}
                {isCancelled && (
                  <motion.span
                    key="cancelled-badge"
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: -20 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-orange-50 text-orange-700 border border-orange-200"
                  >
                    Cancelled
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Reactivate Button - Prominent placement for cancelled subscriptions */}
          <AnimatePresence mode="wait">
            {isCancelled && onReactivate && daysRemaining !== undefined && daysRemaining > 0 && (
              <motion.div
                key="reactivate-section"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg"
              >
                <div className="text-center space-y-3">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }}
                  >
                    <h3 className="text-lg font-semibold text-green-800 mb-1">Want to continue your subscription?</h3>
                    <p className="text-sm text-green-700">
                      Reactivate now to keep your ${formattedPrice}/month price and avoid any setup hassle.
                    </p>
                    <motion.p 
                      className="text-xs text-green-600 font-medium mt-1"
                      animate={{ 
                        scale: daysRemaining <= 1 ? [1, 1.05, 1] : 1,
                        color: daysRemaining <= 1 ? ['#059669', '#dc2626', '#059669'] : '#059669'
                      }}
                      transition={{ 
                        duration: daysRemaining <= 1 ? 1.5 : 0,
                        repeat: daysRemaining <= 1 ? Infinity : 0
                      }}
                    >
                      {daysRemaining === 1 ? 'Last day' : `${daysRemaining} days left`} to reactivate at your current rate.
                    </motion.p>
                  </motion.div>
                  
                  <motion.button
                    onClick={handleReactivateClick}
                    disabled={isReactivating}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 focus:ring-4 focus:ring-green-200 focus:outline-none shadow-lg"
                    whileHover={{ scale: isReactivating ? 1 : 1.02 }}
                    whileTap={{ scale: isReactivating ? 1 : 0.98 }}
                    animate={{ 
                      scale: isReactivating ? [1, 1.05, 1] : 1,
                      opacity: isReactivating ? 0.8 : 1
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    transition={{ 
                      scale: { duration: isReactivating ? 1 : 0.15 },
                      opacity: { duration: 0.2 },
                      y: { delay: 0.2, duration: 0.3 }
                    }}
                  >
                    <AnimatePresence mode="wait">
                      {isReactivating ? (
                        <motion.div
                          key="loading"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center justify-center space-x-2"
                        >
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            className="h-5 w-5 border-2 border-white border-t-transparent rounded-full"
                          />
                          <span>Reactivating...</span>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="default"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center justify-center space-x-2"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          <span>Reactivate Subscription</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next Payment or Access Until */}
          <AnimatePresence mode="wait">
            {isActive && subscriptionData.currentPeriodEnd && (
              <motion.div
                key={`payment-info-${isActive ? 'active' : 'cancelled'}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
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
                <motion.p 
                  className="text-sm font-medium text-gray-900"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {new Date(subscriptionData.currentPeriodEnd).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric'
                  })}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cancellation Notice */}
          <AnimatePresence>
            {isCancelled && (
              <motion.div
                key="cancellation-notice"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="p-4 bg-orange-50 border border-orange-200 rounded-lg"
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div>
                    <motion.p 
                      className="text-sm font-medium text-orange-800"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      Your subscription has been cancelled
                    </motion.p>
                    <motion.p 
                      className="text-sm text-orange-700 mt-1"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      You&apos;ll continue to have full access until {subscriptionData.currentPeriodEnd && new Date(subscriptionData.currentPeriodEnd).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}.
                    </motion.p>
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