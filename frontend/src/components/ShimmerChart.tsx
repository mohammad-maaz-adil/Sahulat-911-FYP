/**
 * ShimmerChart Component
 * 
 * Reusable shimmer loading skeleton for chart/visualization layouts
 * Provides a placeholder during chart data loading
 * Matches dimensions of actual charts to prevent layout shift
 */

import React from 'react';

interface ShimmerChartProps {
  /** Chart type (affects the shimmer pattern) */
  type?: 'pie' | 'bar' | 'line' | 'map';
  /** Height of the chart container */
  height?: string;
}

const ShimmerChartComponent: React.FC<ShimmerChartProps> = ({ 
  type = 'bar',
  height = 'h-64' 
}) => {
  return (
    <div className={`bg-[#0d1b17] border border-[#10b981]/20 rounded-2xl p-6 ${height} flex items-center justify-center animate-pulse`}>
      {type === 'pie' && (
        <div className="relative">
          <div className="w-40 h-40 rounded-full border-8 border-[#10b981]/10"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 rounded-full bg-[#0b1411]"></div>
          </div>
        </div>
      )}
      
      {type === 'bar' && (
        <div className="flex items-end justify-around w-full h-full gap-4 px-8">
          {Array.from({ length: 6 }).map((_, index) => (
            <div 
              key={index}
              className="bg-[#10b981]/10 rounded-t-lg w-full"
              style={{ 
                height: `${Math.floor(Math.random() * 60) + 40}%`,
                animationDelay: `${index * 100}ms`
              }}
            ></div>
          ))}
        </div>
      )}
      
      {type === 'line' && (
        <div className="w-full h-full flex flex-col justify-between p-8">
          {Array.from({ length: 5 }).map((_, index) => (
            <div 
              key={index}
              className="h-px bg-[#10b981]/10 w-full"
            ></div>
          ))}
        </div>
      )}
      
      {type === 'map' && (
        <div className="w-full h-full relative overflow-hidden rounded-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-[#10b981]/5 to-[#10b981]/10"></div>
          <div className="absolute top-1/4 left-1/4 w-4 h-4 bg-[#10b981]/20 rounded-full"></div>
          <div className="absolute top-1/2 right-1/3 w-4 h-4 bg-[#10b981]/20 rounded-full"></div>
          <div className="absolute bottom-1/3 left-1/2 w-4 h-4 bg-[#10b981]/20 rounded-full"></div>
        </div>
      )}
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
export const ShimmerChart = React.memo(ShimmerChartComponent);
