/**
 * ShimmerTable Component
 * 
 * Reusable shimmer loading skeleton for table layouts
 * Displays placeholder rows during data loading
 * Maintains exact dimensions to prevent layout shift
 */

import React from 'react';

interface ShimmerTableProps {
  /** Number of rows to display */
  rows?: number;
  /** Number of columns to display */
  columns?: number;
  /** Whether to show the header row */
  showHeader?: boolean;
}

const ShimmerTableComponent: React.FC<ShimmerTableProps> = ({ 
  rows = 5, 
  columns = 6,
  showHeader = true 
}) => {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full">
        {showHeader && (
          <thead className="bg-[#0b1411] border-b border-[#10b981]/20">
            <tr>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <th key={colIndex} className="px-6 py-4 text-left">
                  <div className="h-4 bg-[#10b981]/10 rounded animate-pulse w-24"></div>
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-[#10b981]/10">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-[#0d1b17]/50">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <td key={colIndex} className="px-6 py-4">
                  <div 
                    className="h-4 bg-[#10b981]/10 rounded animate-pulse"
                    style={{
                      width: `${Math.floor(Math.random() * 40) + 60}%`,
                      animationDelay: `${(rowIndex * columns + colIndex) * 50}ms`
                    }}
                  ></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
export const ShimmerTable = React.memo(ShimmerTableComponent);
