import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { transactionAPI } from '../../utils/api';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Select from '../UI/Select';
import { Calendar, DollarSign, Tag, CreditCard, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const TransactionForm = ({ transaction, onSave, onCancel }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: transaction ? {
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      account: transaction.account,
      toAccount: transaction.toAccount || '',
      date: transaction.date ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      notes: transaction.notes || '',
    } : {
      type: 'expense',
      amount: '',
      category: '',
      account: '',
      toAccount: '',
      date: new Date().toISOString().split('T')[0],
      notes: '',
    },
  });

  const watchedType = watch('type');
  const watchedAccount = watch('account');

  // Get filtered categories based on transaction type
  const getFilteredCategories = () => {
    if (!user?.categories) return [];
    return user.categories.filter(cat => cat.type === watchedType);
  };

  // Get accounts excluding the selected account for transfers
  const getFilteredAccounts = () => {
    if (!user?.accounts) return [];
    if (watchedType === 'transfer' && watchedAccount) {
      return user.accounts.filter(acc => acc.name !== watchedAccount);
    }
    return user.accounts;
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      
      if (transaction) {
        await transactionAPI.updateTransaction(transaction._id, data);
        toast.success('Transaction updated successfully');
      } else {
        await transactionAPI.createTransaction(data);
        toast.success('Transaction created successfully');
      }
      
      onSave();
    } catch (error) {
      console.error('Error saving transaction:', error);
      toast.error('Failed to save transaction');
    } finally {
      setLoading(false);
    }
  };

  const typeOptions = [
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' },
    { value: 'transfer', label: 'Transfer' },
  ];

  const categoryOptions = getFilteredCategories().map(cat => ({
    value: cat.name,
    label: cat.name,
  }));

  const accountOptions = user?.accounts?.map(acc => ({
    value: acc.name,
    label: acc.name,
  })) || [];

  const toAccountOptions = getFilteredAccounts().map(acc => ({
    value: acc.name,
    label: acc.name,
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Transaction Type */}
        <Select
          label="Transaction Type"
          options={typeOptions}
          value={watchedType}
          onChange={(e) => {
            setValue('type', e.target.value);
            setValue('category', '');
            setValue('toAccount', '');
          }}
          error={errors.type?.message}
          required
        />

        {/* Amount */}
        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register('amount', {
            required: 'Amount is required',
            min: { value: 0.01, message: 'Amount must be greater than 0' },
          })}
          required
        />

        {/* Category */}
        <Select
          label="Category"
          options={categoryOptions}
          placeholder="Select a category"
          error={errors.category?.message}
          {...register('category', { required: 'Category is required' })}
          required
        />

        {/* Account */}
        <Select
          label="From Account"
          options={accountOptions}
          placeholder="Select an account"
          error={errors.account?.message}
          {...register('account', { required: 'Account is required' })}
          required
        />

        {/* To Account (for transfers) */}
        {watchedType === 'transfer' && (
          <Select
            label="To Account"
            options={toAccountOptions}
            placeholder="Select destination account"
            error={errors.toAccount?.message}
            {...register('toAccount', { 
              required: watchedType === 'transfer' ? 'To account is required' : false 
            })}
            required={watchedType === 'transfer'}
          />
        )}

        {/* Date */}
        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register('date', { required: 'Date is required' })}
          required
        />
      </div>

      {/* Notes */}
      <Input
        label="Notes"
        type="text"
        placeholder="Add a note (optional)"
        error={errors.notes?.message}
        {...register('notes', {
          maxLength: { value: 500, message: 'Notes cannot exceed 500 characters' },
        })}
      />

      {/* Form Actions */}
      <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={loading}
        >
          {transaction ? 'Update Transaction' : 'Add Transaction'}
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
