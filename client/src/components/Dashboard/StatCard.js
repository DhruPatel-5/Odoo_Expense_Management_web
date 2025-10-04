import React from 'react';
import { clsx } from 'clsx';

const StatCard = ({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  color = 'primary',
  className = '',
}) => {
  const colorClasses = {
    primary: 'text-primary-600 bg-primary-100 dark:bg-primary-900 dark:text-primary-200',
    success: 'text-success-600 bg-success-100 dark:bg-success-900 dark:text-success-200',
    danger: 'text-danger-600 bg-danger-100 dark:bg-danger-900 dark:text-danger-200',
    warning: 'text-warning-600 bg-warning-100 dark:bg-warning-900 dark:text-warning-200',
  };

  const getChangeColor = () => {
    if (typeof change === 'string') {
      if (change === 'positive') return 'text-success-600';
      if (change === 'negative') return 'text-danger-600';
      return 'text-gray-600 dark:text-gray-400';
    }
    return 'text-gray-600 dark:text-gray-400';
  };

  return (
    <div className={clsx('stat-card', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="stat-label">{title}</p>
          <p className="stat-value">{value}</p>
          <p className={clsx('text-sm mt-1', getChangeColor())}>
            {typeof change === 'number' ? `${change} ${changeLabel}` : changeLabel}
          </p>
        </div>
        <div className={clsx('p-3 rounded-full', colorClasses[color])}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
