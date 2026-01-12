import React from 'react';
import Button from '@/components/ui/Button';

interface DownsellOfferProps {
  currentPrice: number; // in cents
  discountedPrice: number; // in cents
  onAcceptOffer: () => void;
  onDeclineOffer: () => void;
  isProcessing?: boolean;
}

const DownsellOffer: React.FC<DownsellOfferProps> = ({
  currentPrice,
  discountedPrice,
  onAcceptOffer,
  onDeclineOffer,
  isProcessing = false
}) => {
  const formatPrice = (priceInCents: number) => {
    return `$${(priceInCents / 100).toFixed(0)}`;
  };

  const savings = currentPrice - discountedPrice;

  return (
    <div className="p-6">
      <div className="text-center mb-8">
        <div className="mb-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Wait! We have a special offer for you
        </h2>
        <p className="text-gray-600 mb-6">
          Before you go, how about we give you <span className="font-semibold text-green-600">{formatPrice(savings)} off</span> your monthly subscription?{'\u00A0'}
        </p>
      </div>

      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6 mb-6">
        <div className="text-center">
          <div className="flex items-center justify-center space-x-4 mb-4">
            <div className="text-center">
              <div className="text-sm text-gray-500 mb-1">Current Price</div>
              <div className="text-2xl font-bold text-gray-400 line-through">
                {formatPrice(currentPrice)}/month
              </div>
            </div>
            <div className="flex items-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
            <div className="text-center">
              <div className="text-sm text-green-600 mb-1 font-medium">Special Price</div>
              <div className="text-3xl font-bold text-green-600">
                {formatPrice(discountedPrice)}/month
              </div>
            </div>
          </div>
          
          <div className="inline-flex items-center bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Save {formatPrice(savings)} per month
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h3 className="font-medium text-gray-900 mb-2">What you&apos;ll still get:</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-center">
            <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Full access to all job listings
          </li>
          <li className="flex items-center">
            <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Priority support
          </li>
          <li className="flex items-center">
            <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Advanced search filters
          </li>
          <li className="flex items-center">
            <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Cancel anytime
          </li>
        </ul>
      </div>

      <div className="space-y-3">
        <Button
          variant="primary"
          onClick={onAcceptOffer}
          isLoading={isProcessing}
          disabled={isProcessing}
          className="w-full text-base py-4"
        >
          Yes, I&apos;ll take the {formatPrice(savings)} discount!
        </Button>
        <Button
          variant="ghost"
          onClick={onDeclineOffer}
          disabled={isProcessing}
          className="w-full text-gray-600 hover:text-gray-800"
        >
          No thanks, I still want to cancel
        </Button>
      </div>

      <p className="text-xs text-gray-500 text-center mt-4">
        This special pricing will be applied to your next billing cycle and continue until you cancel.
      </p>
    </div>
  );
};

export default DownsellOffer; 