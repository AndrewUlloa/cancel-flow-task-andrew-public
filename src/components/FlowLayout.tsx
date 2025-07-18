import React from 'react';
import { useRouter } from 'next/navigation';

interface FlowLayoutProps {
  /**
   * Title shown at the top of the page.
   */
  title: string;
  /**
   * When true a back button (router.back) is rendered in the header.
   * Useful for multi-step flows where users can return to the previous step.
   */
  showBack?: boolean;
  /**
   * Children to render inside the layout body.
   */
  children: React.ReactNode;
}

/**
 * A thin wrapper that provides a consistent page‐level layout for all multi-step
 * flow screens (e.g. subscription cancellation). It handles the page chrome –
 * title, optional back button – and applies the same spacing / max-width so
 * individual steps only need to worry about their own UI.
 */
export default function FlowLayout({ title, showBack = false, children }: FlowLayoutProps) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-8">
          {showBack && (
            <button
              type="button"
              aria-label="Go back"
              onClick={() => router.back()}
              className="mr-4 flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
            >
              {/* Icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Back
            </button>
          )}
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 truncate">
            {title}
          </h1>
        </div>

        {/* Body */}
        <div className="bg-white shadow rounded-lg p-6">
          {children}
        </div>
      </div>
    </div>
  );
}