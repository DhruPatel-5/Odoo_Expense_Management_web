import React from 'react';
import { formatCurrency } from '../../utils/api';
import Badge from '../UI/Badge';

const BudgetSuggestions = ({ data = [] }) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No budget suggestions available</p>
      </div>
    );
  }

  const getSuggestionColor = (suggestion) => {
    if (suggestion.includes('High spending')) return 'danger';
    if (suggestion.includes('Moderate spending')) return 'warning';
    return 'success';
  };

  return (
    <div className="space-y-4">
      {data.map((item, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
        >
          <div className="flex-1">
            <div className="flex items-center space-x-3">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                {item.category}
              </h4>
              <Badge
                variant={getSuggestionColor(item.suggestion)}
                size="sm"
              >
                {item.percentage}% of spending
              </Badge>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {item.suggestion}
            </p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Monthly Average: {formatCurrency(item.monthlyAverage)}</span>
              <span>Transactions: {item.transactionCount}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default BudgetSuggestions;
