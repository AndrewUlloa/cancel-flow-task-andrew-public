import React from 'react';
import Button from '@/components/ui/Button';

interface CancellationConfirmationProps {
  onConfirmCancellation: () => void;
  onGoBack: () => void;
  isProcessing?: boolean;
  reason?: string;
}

const CancellationConfirmation: React.FC<CancellationConfirmationProps> = ({
  onConfirmCancellation,
  onGoBack,
  isProcessing = false,
  reason
}) => {
  return (
    <div className="p-6">
      <div className="text-center mb-8">
        <div className="mb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Confirm Cancellation
        </h2>
        <p className="text-gray-600">
          Are you sure you want to cancel your Migrate Mate subscription?{'\u00A0'}
        </p>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <h3 className="font-medium text-red-900 mb-3">What happens when you cancel:</h3>
        <ul className="space-y-2 text-sm text-red-700">
          <li className="flex items-start">
            <svg className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            Your subscription will be marked for cancellation
          </li>
          <li className="flex items-start">
            <svg className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            You&apos;ll lose access to premium features at the end of your billing period
          </li>
          <li className="flex items-start">
            <svg className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            No further charges will be made
          </li>
          <li className="flex items-start">
            <svg className="w-4 h-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            You can reactivate your subscription anytime
          </li>
        </ul>
      </div>

      {reason && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Your cancellation reason:</h4>
          <p className="text-sm text-gray-600 italic">&quot;{reason}&quot;</p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-900 mb-1">Need help instead?{'\u00A0'}</h4>
            <p className="text-sm text-blue-700">
              Our support team is here to help with any issues you&apos;re experiencing. 
              <button 
                className="underline hover:no-underline ml-1"
                onClick={() => console.log('Contact support clicked')}
              >
                Contact us
              </button> before canceling.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Button
          variant="danger"
          onClick={onConfirmCancellation}
          isLoading={isProcessing}
          disabled={isProcessing}
          className="w-full text-base py-4"
        >
          {isProcessing ? 'Processing cancellation...' : 'Yes, cancel my subscription'}
        </Button>
        <Button
          variant="secondary"
          onClick={onGoBack}
          disabled={isProcessing}
          className="w-full"
        >
          Go back
        </Button>
      </div>

      <p className="text-xs text-gray-500 text-center mt-4">
        This action will cancel your subscription at the end of your current billing period.
      </p>
    </div>
  );
};

export default CancellationConfirmation; 