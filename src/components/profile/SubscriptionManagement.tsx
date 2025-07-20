import React, { useState, useEffect } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';

const chevronVariants = cva(
  'w-4 h-4 ml-2 transition-transform duration-300',
  {
    variants: {
      isOpen: {
        true: 'rotate-180',
        false: ''
      }
    }
  }
);

const collapsibleVariants = cva(
  'overflow-hidden transition-all duration-300 ease-out',
  {
    variants: {
      isOpen: {
        true: 'max-h-56 opacity-100 mt-4',
        false: 'max-h-0 opacity-0'
      }
    }
  }
);

interface SubscriptionManagementProps {
  onUpdatePaymentMethod: () => void;
  onViewBillingHistory: () => void;
  onCancelSubscription: () => void;
  isSubscriptionActive: boolean;
  isCancelled?: boolean;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({
  onUpdatePaymentMethod,
  onViewBillingHistory,
  onCancelSubscription,
  isSubscriptionActive,
  isCancelled = false,
}) => {
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

  // Cleanup effect for potential future layout shift prevention
  useEffect(() => {
    return () => {
      document.body.style.paddingRight = '';
    };
  }, [showAdvancedSettings]);

  return (
    <div className="px-6 py-6">
      <Button
        variant="secondary"
        onClick={() => {
          setShowAdvancedSettings(!showAdvancedSettings);
          console.log('Settings toggled:', !showAdvancedSettings);
        }}
        className="w-full group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span className="text-sm font-medium">Manage Subscription</span>
        <svg 
          className={cn(chevronVariants({ isOpen: showAdvancedSettings }))}
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </Button>

      {/* Collapsible Settings Content */}
      <div className={cn(collapsibleVariants({ isOpen: showAdvancedSettings }))}>
        <div>
          <div className="space-y-3">
            {/* Payment method - only show for active subscriptions */}
            {isSubscriptionActive && (
              <Button
                variant="secondary"
                onClick={onUpdatePaymentMethod}
                className="w-full"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <span className="text-sm font-medium">Update payment method</span>
              </Button>
            )}
            
            {/* Billing history - always available */}
            <Button
              variant="secondary"
              onClick={onViewBillingHistory}
              className="w-full"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="text-sm font-medium">View billing history</span>
            </Button>
            
            {/* Cancel/Cancelled status */}
            {isSubscriptionActive && !isCancelled && (
              <Button
                variant="danger"
                onClick={onCancelSubscription}
                className="w-full group"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-sm font-medium">Cancel Migrate Mate</span>
              </Button>
            )}
            
            {isCancelled && (
              <div className="w-full p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center justify-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-medium text-orange-800">Subscription cancelled</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionManagement; 