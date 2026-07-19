/**
 * ShimmerForm Component
 * 
 * Reusable shimmer loading skeleton for form layouts
 * Displays placeholder fields during data loading
 * Useful for edit forms that need to fetch existing data
 */

import React from 'react';

interface ShimmerFormProps {
  /** Number of form fields to display */
  fields?: number;
  /** Whether to show submit button placeholder */
  showButton?: boolean;
}

const ShimmerFormComponent: React.FC<ShimmerFormProps> = ({ 
  fields = 6,
  showButton = true 
}) => {
  return (
    <div className="space-y-6 animate-pulse">
      {Array.from({ length: fields }).map((_, index) => (
        <div key={index} className="space-y-2">
          {/* Label shimmer */}
          <div className="h-4 bg-[#10b981]/10 rounded w-32"></div>
          {/* Input field shimmer */}
          <div className="h-12 bg-[#0d1b17] border border-[#10b981]/20 rounded-xl"></div>
        </div>
      ))}
      
      {showButton && (
        <div className="flex gap-4 pt-4">
          {/* Submit button shimmer */}
          <div className="h-12 bg-[#10b981]/20 rounded-xl w-32"></div>
          {/* Cancel button shimmer */}
          <div className="h-12 bg-[#10b981]/10 rounded-xl w-32"></div>
        </div>
      )}
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
export const ShimmerForm = React.memo(ShimmerFormComponent);
