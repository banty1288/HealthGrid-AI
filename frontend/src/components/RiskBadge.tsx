import React from 'react';

export const RiskBadge: React.FC<{ level: string; score?: number }> = ({ level, score }) => {
  const getStyles = () => {
    switch (level.toUpperCase()) {
      case 'NORMAL':
        return 'bg-green-900/30 text-green-400 border-green-800';
      case 'WATCH':
        return 'bg-yellow-900/30 text-yellow-400 border-yellow-800';
      case 'HIGH':
        return 'bg-orange-900/30 text-orange-400 border-orange-800';
      case 'CRITICAL':
        return 'bg-red-900/30 text-red-400 border-red-800 animate-pulse';
      default:
        return 'bg-gray-900/30 text-gray-400 border-gray-800';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyles()}`}>
      {level.toUpperCase()}
      {score !== undefined && <span className="ml-1 opacity-75">({score.toFixed(1)})</span>}
    </span>
  );
};
