import React from 'react';

export const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center py-12">
    <div className="w-10 h-10 border-4 border-teal-900 border-t-teal-500 rounded-full animate-spin"></div>
    <p className="mt-4 text-gray-400 font-medium">Loading data...</p>
  </div>
);
