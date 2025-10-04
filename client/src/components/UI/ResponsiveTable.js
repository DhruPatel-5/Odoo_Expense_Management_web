import React from 'react';
import { clsx } from 'clsx';

const ResponsiveTable = ({ 
  children, 
  className = '',
  ...props 
}) => {
  const tableClasses = clsx(
    'min-w-full divide-y divide-gray-200 dark:divide-gray-700',
    className
  );

  return (
    <div className="overflow-x-auto">
      <table className={tableClasses} {...props}>
        {children}
      </table>
    </div>
  );
};

const TableHeader = ({ children, className = '' }) => (
  <thead className={clsx('bg-gray-50 dark:bg-gray-800', className)}>
    {children}
  </thead>
);

const TableBody = ({ children, className = '' }) => (
  <tbody className={clsx('bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700', className)}>
    {children}
  </tbody>
);

const TableRow = ({ children, className = '', hover = true }) => (
  <tr className={clsx(
    hover && 'hover:bg-gray-50 dark:hover:bg-gray-800',
    className
  )}>
    {children}
  </tr>
);

const TableCell = ({ children, className = '', header = false }) => {
  const baseClasses = 'px-6 py-4 whitespace-nowrap';
  const textClasses = header 
    ? 'text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'
    : 'text-sm text-gray-900 dark:text-gray-100';

  return (
    <td className={clsx(baseClasses, textClasses, className)}>
      {children}
    </td>
  );
};

const TableHeaderCell = ({ children, className = '' }) => (
  <th className={clsx('px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider', className)}>
    {children}
  </th>
);

ResponsiveTable.Header = TableHeader;
ResponsiveTable.Body = TableBody;
ResponsiveTable.Row = TableRow;
ResponsiveTable.Cell = TableCell;
ResponsiveTable.HeaderCell = TableHeaderCell;

export default ResponsiveTable;
