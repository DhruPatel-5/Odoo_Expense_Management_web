import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  getMe: () => api.get('/auth/me'),
};

export const userAPI = {
  updateProfile: (data) => api.put('/users/profile', data),
  updatePassword: (currentPassword, newPassword) => 
    api.put('/users/password', { currentPassword, newPassword }),
  addCategory: (data) => api.post('/users/categories', data),
  deleteCategory: (categoryId) => api.delete(`/users/categories/${categoryId}`),
  addAccount: (data) => api.post('/users/accounts', data),
  deleteAccount: (accountId) => api.delete(`/users/accounts/${accountId}`),
};

export const transactionAPI = {
  getTransactions: (params) => api.get('/transactions', { params }),
  getTransaction: (id) => api.get(`/transactions/${id}`),
  createTransaction: (data) => api.post('/transactions', data),
  updateTransaction: (id, data) => api.put(`/transactions/${id}`, data),
  deleteTransaction: (id) => api.delete(`/transactions/${id}`),
  getSummary: () => api.get('/transactions/summary/current-month'),
  getRecent: (limit) => api.get('/transactions/recent', { params: { limit } }),
};

export const analyticsAPI = {
  getSummary: (startDate, endDate) => 
    api.get('/analytics/summary', { params: { startDate, endDate } }),
  getCategoryBreakdown: (type, startDate, endDate) => 
    api.get('/analytics/category-breakdown', { params: { type, startDate, endDate } }),
  getMonthlyTrends: (months) => 
    api.get('/analytics/monthly-trends', { params: { months } }),
  getAccountBalance: () => api.get('/analytics/account-balance'),
  getBudgetSuggestions: (months) => 
    api.get('/analytics/budget-suggestions', { params: { months } }),
  getSpendingPatterns: (months) => 
    api.get('/analytics/spending-patterns', { params: { months } }),
};

export const exportAPI = {
  exportTransactionsExcel: (params) => 
    api.get('/export/transactions/excel', { params, responseType: 'blob' }),
  exportTransactionsPDF: (params) => 
    api.get('/export/transactions/pdf', { params, responseType: 'blob' }),
  exportBalanceSheetExcel: (params) => 
    api.get('/export/balance-sheet/excel', { params, responseType: 'blob' }),
  exportReportPDF: (params) => 
    api.get('/export/reports/pdf', { params, responseType: 'blob' }),
};

// Utility functions
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const formatCurrency = (amount, currency = 'USD', compact = false) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '$0.00';
  }

  const options = {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  };

  if (compact && Math.abs(amount) >= 1000) {
    options.notation = 'compact';
    options.compactDisplay = 'short';
  }

  try {
    return new Intl.NumberFormat('en-US', options).format(amount);
  } catch (error) {
    // Fallback for unsupported currencies
    return `${currency} ${amount.toFixed(2)}`;
  }
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getDateRange = (period) => {
  const now = new Date();
  const start = new Date();
  
  switch (period) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      break;
    case 'week':
      start.setDate(now.getDate() - 7);
      break;
    case 'month':
      start.setMonth(now.getMonth() - 1);
      break;
    case 'quarter':
      start.setMonth(now.getMonth() - 3);
      break;
    case 'year':
      start.setFullYear(now.getFullYear() - 1);
      break;
    default:
      start.setMonth(now.getMonth() - 1);
  }
  
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: now.toISOString().split('T')[0],
  };
};

export const getTransactionTypeColor = (type) => {
  switch (type) {
    case 'income':
      return 'text-success-600 bg-success-100 dark:bg-success-900 dark:text-success-200';
    case 'expense':
      return 'text-danger-600 bg-danger-100 dark:bg-danger-900 dark:text-danger-200';
    case 'transfer':
      return 'text-primary-600 bg-primary-100 dark:bg-primary-900 dark:text-primary-200';
    default:
      return 'text-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-gray-300';
  }
};

export const getTransactionTypeIcon = (type) => {
  switch (type) {
    case 'income':
      return 'TrendingUp';
    case 'expense':
      return 'TrendingDown';
    case 'transfer':
      return 'ArrowRightLeft';
    default:
      return 'DollarSign';
  }
};

export default api;
