import React from 'react';
import Button from '@/components/ui/Button';

interface HeaderProps {
  onBackToJobs: () => void;
  onSignOut: () => void;
  isSigningOut?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onBackToJobs, onSignOut, isSigningOut = false }) => {
  return (
    <div className="px-6 py-8 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          <span className="sm:hidden">Profile</span>
          <span className="hidden sm:inline">My Profile</span>
        </h1>
        <div className="flex space-x-2 sm:space-x-3 header-buttons">
          <Button
            variant="primary"
            size="md"
            onClick={onBackToJobs}
            className="inline-flex items-center min-w-0 flex-shrink"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="sm:hidden">Jobs</span>
            <span className="hidden sm:inline">Back to jobs</span>
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={onSignOut}
            isLoading={isSigningOut}
            disabled={isSigningOut}
            className="whitespace-nowrap flex-shrink-0"
          >
            {isSigningOut ? 'Signing out...' : 'Sign out'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Header; 