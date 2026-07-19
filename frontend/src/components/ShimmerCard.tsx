/**
 * ShimmerCard Component
 * 
 * Reusable shimmer loading skeleton for card layouts
 * Used during data loading to prevent layout shift and maintain visual continuity
 * Matches the existing dark theme with emerald accents
 */

import React from 'react';

interface ShimmerCardProps {
  /** Number of cards to display */
  count?: number;
  /** Custom height for the card (default: 'h-32') */
  height?: string;
  /** Whether to show icon placeholder */
  showIcon?: boolean;
}

export const ShimmerCard: React.FC<ShimmerCardProps> = ({ 
  count = 1, 
  height = 'h-32',
  showIcon = true 
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`bg-[#0d1b17] border border-[#10b981]/20 rounded-2xl p-6 ${height} animate-pulse`}
        >
          <div className="flex items-start justify-between h-full">
            <div className="flex-1 space-y-3">
              {/* Title shimmer */}
              <div className="h-4 bg-[#10b981]/10 rounded w-24"></div>
              {/* Value shimmer */}
              <div className="h-8 bg-[#10b981]/20 rounded w-32"></div>
              {/* Subtitle shimmer */}
              <div className="h-3 bg-[#10b981]/10 rounded w-40"></div>
            </div>
            {/* Icon placeholder */}
            {showIcon && (
              <div className="w-12 h-12 bg-[#10b981]/10 rounded-xl"></div>
            )}
          </div>
        </div>
      ))}
    </>
  );
};
