import React from 'react';
import { clsx } from 'clsx';

const ScoreBadge = ({ score }) => {
  const getStyle = (s) => {
    if (s >= 80) return 'border-gold text-[#92750a] shadow-gold/20';
    if (s >= 50) return 'border-amber-500 text-amber-700 shadow-amber-500/20';
    return 'border-red-500 text-red-700 shadow-red-500/20';
  };

  return (
    <div className={clsx(
      'w-12 h-12 rounded-full border-4 bg-white flex items-center justify-center font-bold text-sm shadow-lg interactive hover:scale-110',
      getStyle(score)
    )}>
      {Math.round(score)}
    </div>
  );
};

export default ScoreBadge;
