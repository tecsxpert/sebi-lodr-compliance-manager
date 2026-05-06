import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Button = ({ children, className, variant = 'primary', size = 'md', loading = false, ...props }) => {
  const variants = {
    primary: 'bg-gold text-navy hover:bg-[#b08e30] shadow-lg shadow-gold/20',
    secondary: 'bg-navy text-gold hover:bg-navy/90 shadow-lg shadow-navy/20',
    outline: 'bg-transparent border-2 border-navy text-navy hover:bg-navy hover:text-white',
    danger: 'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20',
    ghost: 'bg-transparent text-navy/60 hover:text-navy hover:bg-navy/5',
  };

  const sizes = {
    sm: 'px-4 py-2 text-[10px] font-bold uppercase tracking-widest',
    md: 'px-6 py-3 text-xs font-bold uppercase tracking-widest',
    lg: 'px-8 py-4 text-sm font-bold uppercase tracking-widest',
  };

  return (
    <button
      className={twMerge(
        'inline-flex items-center justify-center rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed interactive',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : null}
      {children}
    </button>
  );
};

export default Button;
