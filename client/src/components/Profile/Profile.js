import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { userAPI, exportAPI, downloadFile } from '../../utils/api';
import Card from '../UI/Card';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Modal from '../UI/Modal';
import LoadingSpinner from '../UI/LoadingSpinner';
import { User, Settings, Download, Plus, Trash2, Sun, Moon, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      theme: user?.theme || 'light',
      currency: user?.currency || 'USD',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
  } = useForm();

  const {
    register: registerCategory,
    handleSubmit: handleCategorySubmit,
    formState: { errors: categoryErrors },
    reset: resetCategory,
  } = useForm();

  const {
    register: registerAccount,
    handleSubmit: handleAccountSubmit,
    formState: { errors: accountErrors },
    reset: resetAccount,
  } = useForm();

  const themeOptions = [
    { value: 'light', label: 'Light Mode' },
    { value: 'dark', label: 'Dark Mode' },
  ];

  const currencyOptions = [
    { value: 'USD', label: 'USD - US Dollar' },
    { value: 'INR', label: 'INR - Indian Rupee' },
    { value: 'EUR', label: 'EUR - Euro' },
    { value: 'GBP', label: 'GBP - British Pound' },
    { value: 'CAD', label: 'CAD - Canadian Dollar' },
    { value: 'AUD', label: 'AUD - Australian Dollar' },
    { value: 'JPY', label: 'JPY - Japanese Yen' },
    { value: 'CNY', label: 'CNY - Chinese Yuan' },
  ];

  const accountTypeOptions = [
    { value: 'cash', label: 'Cash' },
    { value: 'bank', label: 'Bank Account' },
    { value: 'credit', label: 'Credit Card' },
    { value: 'digital', label: 'Digital Wallet' },
  ];

  const onProfileSubmit = async (data) => {
    try {
      setLoading(true);
      const response = await userAPI.updateProfile(data);
      updateUser(response.data.user);
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    try {
      setLoading(true);
      await userAPI.updatePassword(data.currentPassword, data.newPassword);
      toast.success('Password updated successfully');
      setShowPasswordModal(false);
      resetPassword();
    } catch (error) {
      console.error('Error updating password:', error);
      toast.error('Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const onCategorySubmit = async (data) => {
    try {
      setLoading(true);
      await userAPI.addCategory(data);
      toast.success('Category added successfully');
      setShowCategoryModal(false);
      resetCategory();
      // Refresh user data
      window.location.reload();
    } catch (error) {
      console.error('Error adding category:', error);
      toast.error('Failed to add category');
    } finally {
      setLoading(false);
    }
  };

  const onAccountSubmit = async (data) => {
    try {
      setLoading(true);
      await userAPI.addAccount(data);
      toast.success('Account added successfully');
      setShowAccountModal(false);
      resetAccount();
      // Refresh user data
      window.location.reload();
    } catch (error) {
      console.error('Error adding account:', error);
      toast.error('Failed to add account');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        setLoading(true);
        await userAPI.deleteCategory(categoryId);
        toast.success('Category deleted successfully');
        // Refresh user data
        window.location.reload();
      } catch (error) {
        console.error('Error deleting category:', error);
        toast.error('Failed to delete category');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteAccount = async (accountId) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      try {
        setLoading(true);
        await userAPI.deleteAccount(accountId);
        toast.success('Account deleted successfully');
        // Refresh user data
        window.location.reload();
      } catch (error) {
        console.error('Error deleting account:', error);
        toast.error('Failed to delete account');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleExport = async (type, format) => {
    try {
      setExportLoading(true);
      const params = {
        startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0],
      };

      let response;
      let filename;

      switch (type) {
        case 'transactions':
          if (format === 'excel') {
            response = await exportAPI.exportTransactionsExcel(params);
            filename = 'transactions.xlsx';
          } else {
            response = await exportAPI.exportTransactionsPDF(params);
            filename = 'transactions.pdf';
          }
          break;
        case 'balance':
          response = await exportAPI.exportBalanceSheetExcel(params);
          filename = 'balance-sheet.xlsx';
          break;
        case 'report':
          response = await exportAPI.exportReportPDF(params);
          filename = 'financial-report.pdf';
          break;
        default:
          throw new Error('Invalid export type');
      }

      downloadFile(response.data, filename);
      toast.success('Export completed successfully');
    } catch (error) {
      console.error('Error exporting data:', error);
      toast.error('Failed to export data');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Profile Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage your account settings, preferences, and data
        </p>
      </div>

      {/* Profile Information */}
      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Profile Information
          </h3>
        </Card.Header>
        <Card.Body>
          <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Full Name"
                type="text"
                error={profileErrors.name?.message}
                {...registerProfile('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' },
                })}
                required
              />

              <Input
                label="Email Address"
                type="email"
                error={profileErrors.email?.message}
                {...registerProfile('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Invalid email address',
                  },
                })}
                required
              />

              <Select
                label="Theme"
                options={themeOptions}
                error={profileErrors.theme?.message}
                {...registerProfile('theme', { required: 'Theme is required' })}
                required
              />

              <Select
                label="Currency"
                options={currencyOptions}
                error={profileErrors.currency?.message}
                {...registerProfile('currency', { required: 'Currency is required' })}
                required
              />
            </div>

            <div className="flex items-center justify-end space-x-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setShowPasswordModal(true)}
              >
                Change Password
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                disabled={loading}
              >
                Update Profile
              </Button>
            </div>
          </form>
        </Card.Body>
      </Card>

      {/* Categories Management */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Categories
            </h3>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowCategoryModal(true)}
            >
              <Plus size={16} className="mr-2" />
              Add Category
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user?.categories?.map((category) => (
              <div
                key={category._id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {category.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {category.type}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteCategory(category._id)}
                  className="text-danger-600 hover:text-danger-800 dark:text-danger-400 dark:hover:text-danger-300"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>

      {/* Accounts Management */}
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Accounts
            </h3>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAccountModal(true)}
            >
              <Plus size={16} className="mr-2" />
              Add Account
            </Button>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {user?.accounts?.map((account) => (
              <div
                key={account._id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {account.name}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {account.type}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteAccount(account._id)}
                  className="text-danger-600 hover:text-danger-800 dark:text-danger-400 dark:hover:text-danger-300"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </Card.Body>
      </Card>

      {/* Export Data */}
      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Export Data
          </h3>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                Transactions
              </h4>
              <div className="space-y-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => handleExport('transactions', 'excel')}
                  loading={exportLoading}
                  disabled={exportLoading}
                >
                  <Download size={16} className="mr-2" />
                  Export as Excel
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => handleExport('transactions', 'pdf')}
                  loading={exportLoading}
                  disabled={exportLoading}
                >
                  <Download size={16} className="mr-2" />
                  Export as PDF
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                Balance Sheet
              </h4>
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => handleExport('balance', 'excel')}
                loading={exportLoading}
                disabled={exportLoading}
              >
                <Download size={16} className="mr-2" />
                Export as Excel
              </Button>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                Financial Report
              </h4>
              <Button
                variant="secondary"
                size="sm"
                className="w-full"
                onClick={() => handleExport('report', 'pdf')}
                loading={exportLoading}
                disabled={exportLoading}
              >
                <Download size={16} className="mr-2" />
                Export as PDF
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {/* Password Change Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => {
          setShowPasswordModal(false);
          resetPassword();
        }}
        title="Change Password"
      >
        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            error={passwordErrors.currentPassword?.message}
            {...registerPassword('currentPassword', {
              required: 'Current password is required',
            })}
            required
          />

          <Input
            label="New Password"
            type="password"
            error={passwordErrors.newPassword?.message}
            {...registerPassword('newPassword', {
              required: 'New password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
            })}
            required
          />

          <div className="flex items-center justify-end space-x-4 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowPasswordModal(false);
                resetPassword();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Update Password
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Category Modal */}
      <Modal
        isOpen={showCategoryModal}
        onClose={() => {
          setShowCategoryModal(false);
          resetCategory();
        }}
        title="Add Category"
      >
        <form onSubmit={handleCategorySubmit(onCategorySubmit)} className="space-y-4">
          <Input
            label="Category Name"
            type="text"
            error={categoryErrors.name?.message}
            {...registerCategory('name', {
              required: 'Category name is required',
            })}
            required
          />

          <Select
            label="Type"
            options={[
              { value: 'expense', label: 'Expense' },
              { value: 'income', label: 'Income' },
            ]}
            error={categoryErrors.type?.message}
            {...registerCategory('type', {
              required: 'Type is required',
            })}
            required
          />

          <Input
            label="Color"
            type="color"
            error={categoryErrors.color?.message}
            {...registerCategory('color')}
          />

          <div className="flex items-center justify-end space-x-4 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowCategoryModal(false);
                resetCategory();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Add Category
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Account Modal */}
      <Modal
        isOpen={showAccountModal}
        onClose={() => {
          setShowAccountModal(false);
          resetAccount();
        }}
        title="Add Account"
      >
        <form onSubmit={handleAccountSubmit(onAccountSubmit)} className="space-y-4">
          <Input
            label="Account Name"
            type="text"
            error={accountErrors.name?.message}
            {...registerAccount('name', {
              required: 'Account name is required',
            })}
            required
          />

          <Select
            label="Account Type"
            options={accountTypeOptions}
            error={accountErrors.type?.message}
            {...registerAccount('type', {
              required: 'Account type is required',
            })}
            required
          />

          <Input
            label="Initial Balance"
            type="number"
            step="0.01"
            error={accountErrors.balance?.message}
            {...registerAccount('balance', {
              valueAsNumber: true,
            })}
          />

          <div className="flex items-center justify-end space-x-4 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAccountModal(false);
                resetAccount();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Add Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Profile;