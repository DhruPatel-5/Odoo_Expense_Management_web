import React from 'react';
import { formatCurrency, formatDate, getTransactionTypeColor } from '../../utils/api';
import Badge from '../UI/Badge';

const RecentTransactions = ({ transactions = [] }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No recent transactions</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {transactions.map((transaction) => (
        <div
          key={transaction._id}
          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
        >
          <div className="flex-1">
            <div className="flex items-center space-x-3">
              <Badge
                variant={transaction.type === 'income' ? 'success' : transaction.type === 'expense' ? 'danger' : 'primary'}
                size="sm"
              >
                {transaction.type}
              </Badge>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">
                  {transaction.category}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {transaction.account}
                </p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-gray-900 dark:text-gray-100">
              {formatCurrency(transaction.amount)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatDate(transaction.date)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentTransactions;
