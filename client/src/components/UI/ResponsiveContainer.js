import React from 'react';
import { clsx } from 'clsx';

const ResponsiveContainer = ({ 
  children, 
  className = '', 
  breakpoint = 'md',
  ...props 
}) => {
  const containerClasses = clsx(
    'w-full mx-auto px-4 sm:px-6 lg:px-8',
    {
      'max-w-sm': breakpoint === 'sm',
      'max-w-md': breakpoint === 'md',
      'max-w-lg': breakpoint === 'lg',
      'max-w-xl': breakpoint === 'xl',
      'max-w-2xl': breakpoint === '2xl',
      'max-w-4xl': breakpoint === '4xl',
      'max-w-6xl': breakpoint === '6xl',
      'max-w-7xl': breakpoint === '7xl',
    },
    className
  );

  return (
    <div className={containerClasses} {...props}>
      {children}
    </div>
  );
};

export default ResponsiveContainer;
