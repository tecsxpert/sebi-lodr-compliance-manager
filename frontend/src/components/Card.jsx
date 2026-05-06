import React from 'react';
import { twMerge } from 'tailwind-merge';

const Card = ({ children, className, title, headerActions, footer }) => {
  return (
    <div className={twMerge('bg-white rounded-3xl shadow-xl shadow-navy/5 border border-gray-100 overflow-hidden relative', className)}>
      {(title || headerActions) && (
        <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
          {title && <h3 className="font-serif font-bold text-navy text-lg">{title}</h3>}
          {headerActions && <div>{headerActions}</div>}
        </div>
      )}
      <div className="p-8">
        {children}
      </div>
      {footer && (
        <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
