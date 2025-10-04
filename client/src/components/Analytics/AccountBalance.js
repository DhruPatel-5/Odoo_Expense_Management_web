import React from 'react';
import { formatCurrency } from '../../utils/api';
import Badge from '../UI/Badge';

const AccountBalance = ({ data = [] }) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">No account balance data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.map((account, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
        >
          <div className="flex-1">
            <div className="flex items-center space-x-3">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                {account.account}
              </h4>
              <Badge
                variant={account.balance >= 0 ? 'success' : 'danger'}
                size="sm"
              >
                {account.balance >= 0 ? 'Positive' : 'Negative'}
              </Badge>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-lg font-semibold ${account.balance >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
              {formatCurrency(account.balance)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AccountBalance;
