import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { transactionAPI } from '../../utils/api';
import { formatCurrency, formatDate, getTransactionTypeColor } from '../../utils/api';
import Card from '../UI/Card';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';
import Modal from '../UI/Modal';
import Badge from '../UI/Badge';
import ResponsiveTable from '../UI/ResponsiveTable';
import TransactionForm from './TransactionForm';
import { Plus, Search, Filter, Edit, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    account: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    fetchTransactions();
  }, [pagination.page, filters]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
      };

      const response = await transactionAPI.getTransactions(params);
      setTransactions(response.data.transactions);
      setPagination(prev => ({
        ...prev,
        total: response.data.total,
        totalPages: response.data.totalPages,
      }));
    } catch (error) {
      console.error('Error fetching transactions:', error);
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleDeleteTransaction = async (id) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      try {
        await transactionAPI.deleteTransaction(id);
        toast.success('Transaction deleted successfully');
        fetchTransactions();
      } catch (error) {
        console.error('Error deleting transaction:', error);
        toast.error('Failed to delete transaction');
      }
    }
  };

  const handleTransactionSaved = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
    fetchTransactions();
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const getFilterOptions = () => {
    const expenseCategories = user?.categories?.filter(cat => cat.type === 'expense') || [];
    const incomeCategories = user?.categories?.filter(cat => cat.type === 'income') || [];
    const accounts = user?.accounts || [];

    return {
      categories: [...expenseCategories, ...incomeCategories],
      accounts,
    };
  };

  const { categories, accounts } = getFilterOptions();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Transactions
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your income, expenses, and transfers
          </p>
        </div>
        <Button
          onClick={handleAddTransaction}
          className="mt-4 sm:mt-0"
        >
          <Plus size={20} className="mr-2" />
          Add Transaction
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Search
              </label>
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10 input"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Type
              </label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input"
              >
                <option value="">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
                <option value="transfer">Transfer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="input"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Account
              </label>
              <select
                value={filters.account}
                onChange={(e) => handleFilterChange('account', e.target.value)}
                className="input"
              >
                <option value="">All Accounts</option>
                {accounts.map((account) => (
                  <option key={account._id} value={account.name}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={() => setFilters({ type: '', category: '', account: '', search: '' })}
                className="w-full"
              >
                <Filter size={20} className="mr-2" />
                Clear Filters
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Transactions Table */}
      <Card>
        <Card.Body>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner size="lg" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No transactions found</p>
            </div>
          ) : (
            <>
              <ResponsiveTable>
                <ResponsiveTable.Header>
                  <tr>
                    <ResponsiveTable.HeaderCell>Date</ResponsiveTable.HeaderCell>
                    <ResponsiveTable.HeaderCell>Type</ResponsiveTable.HeaderCell>
                    <ResponsiveTable.HeaderCell>Amount</ResponsiveTable.HeaderCell>
                    <ResponsiveTable.HeaderCell>Category</ResponsiveTable.HeaderCell>
                    <ResponsiveTable.HeaderCell>Account</ResponsiveTable.HeaderCell>
                    <ResponsiveTable.HeaderCell className="hidden md:table-cell">Notes</ResponsiveTable.HeaderCell>
                    <ResponsiveTable.HeaderCell className="text-right">Actions</ResponsiveTable.HeaderCell>
                  </tr>
                </ResponsiveTable.Header>
                <ResponsiveTable.Body>
                  {transactions.map((transaction) => (
                    <ResponsiveTable.Row key={transaction._id}>
                      <ResponsiveTable.Cell>
                        {formatDate(transaction.date)}
                      </ResponsiveTable.Cell>
                      <ResponsiveTable.Cell>
                        <Badge
                          variant={transaction.type === 'income' ? 'success' : transaction.type === 'expense' ? 'danger' : 'primary'}
                          size="sm"
                        >
                          {transaction.type}
                        </Badge>
                      </ResponsiveTable.Cell>
                      <ResponsiveTable.Cell className="font-medium">
                        {formatCurrency(transaction.amount, user?.currency)}
                      </ResponsiveTable.Cell>
                      <ResponsiveTable.Cell>
                        {transaction.category}
                      </ResponsiveTable.Cell>
                      <ResponsiveTable.Cell>
                        <div>
                          <div>{transaction.account}</div>
                          {transaction.toAccount && (
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              → {transaction.toAccount}
                            </div>
                          )}
                        </div>
                      </ResponsiveTable.Cell>
                      <ResponsiveTable.Cell className="hidden md:table-cell max-w-xs truncate">
                        {transaction.notes || '-'}
                      </ResponsiveTable.Cell>
                      <ResponsiveTable.Cell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEditTransaction(transaction)}
                            className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteTransaction(transaction._id)}
                            className="text-danger-600 hover:text-danger-900 dark:text-danger-400 dark:hover:text-danger-300"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </ResponsiveTable.Cell>
                    </ResponsiveTable.Row>
                  ))}
                </ResponsiveTable.Body>
              </ResponsiveTable>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                    {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                    {pagination.total} results
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={pagination.page === 1}
                      onClick={() => handlePageChange(pagination.page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={pagination.page === pagination.totalPages}
                      onClick={() => handlePageChange(pagination.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Transaction Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
        size="lg"
      >
        <TransactionForm
          transaction={editingTransaction}
          onSave={handleTransactionSaved}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingTransaction(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default Transactions;
