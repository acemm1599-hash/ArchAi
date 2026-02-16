
import React from 'react';

const LoadingSkeleton: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-12 space-y-6">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
      </div>
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-slate-800 animate-pulse">Designing your floor plan...</h3>
        <p className="text-slate-500 max-w-sm">Our AI architect is placing walls, measuring rooms, and optimizing the layout based on your vision.</p>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg mt-8">
        <div className="h-4 bg-slate-200 rounded animate-pulse"></div>
        <div className="h-4 bg-slate-200 rounded animate-pulse col-span-2"></div>
        <div className="h-4 bg-slate-200 rounded animate-pulse col-span-2"></div>
        <div className="h-4 bg-slate-200 rounded animate-pulse"></div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;
