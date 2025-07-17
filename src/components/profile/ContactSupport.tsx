import React from 'react';
import Button from '@/components/ui/Button';

interface ContactSupportProps {
  onContactSupport: () => void;
}

const ContactSupport: React.FC<ContactSupportProps> = ({ onContactSupport }) => {
  return (
    <div className="px-6 py-6 border-b border-gray-200">
      <Button
        variant="primary"
        onClick={onContactSupport}
        className="w-full"
        title="Send email to support"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        <span className="text-sm">Contact support</span>
      </Button>
    </div>
  );
};

export default ContactSupport; 