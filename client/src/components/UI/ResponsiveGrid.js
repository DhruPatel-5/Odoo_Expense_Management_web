import React from 'react';
import { clsx } from 'clsx';

const ResponsiveGrid = ({ 
  children, 
  cols = 1,
  gap = 4,
  className = '',
  ...props 
}) => {
  const gridClasses = clsx(
    'grid',
    {
      'grid-cols-1': cols === 1,
      'grid-cols-2': cols === 2,
      'grid-cols-3': cols === 3,
      'grid-cols-4': cols === 4,
      'grid-cols-5': cols === 5,
      'grid-cols-6': cols === 6,
    },
    {
      'gap-1': gap === 1,
      'gap-2': gap === 2,
      'gap-3': gap === 3,
      'gap-4': gap === 4,
      'gap-6': gap === 6,
      'gap-8': gap === 8,
    },
    'sm:grid-cols-2',
    'md:grid-cols-3',
    'lg:grid-cols-4',
    className
  );

  return (
    <div className={gridClasses} {...props}>
      {children}
    </div>
  );
};

export default ResponsiveGrid;
