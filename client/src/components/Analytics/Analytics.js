import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { analyticsAPI } from '../../utils/api';
import { formatCurrency, getDateRange } from '../../utils/api';
import Card from '../UI/Card';
import Button from '../UI/Button';
import LoadingSpinner from '../UI/LoadingSpinner';
import Select from '../UI/Select';
import ExpenseBreakdownChart from './ExpenseBreakdownChart';
import IncomeBreakdownChart from './IncomeBreakdownChart';
import MonthlyTrendsChart from './MonthlyTrendsChart';
import BudgetSuggestions from './BudgetSuggestions';
import SpendingPatterns from './SpendingPatterns';
import AccountBalance from './AccountBalance';
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react';

const Analytics = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('month');
  const [summary, setSummary] = useState(null);
  const [expenseBreakdown, setExpenseBreakdown] = useState([]);
  const [incomeBreakdown, setIncomeBreakdown] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [budgetSuggestions, setBudgetSuggestions] = useState([]);
  const [spendingPatterns, setSpendingPatterns] = useState(null);
  const [accountBalances, setAccountBalances] = useState([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const { startDate, endDate } = getDateRange(dateRange);
      const months = dateRange === 'year' ? 12 : dateRange === 'quarter' ? 3 : 6;

      const [
        summaryResponse,
        expenseResponse,
        incomeResponse,
        trendsResponse,
        budgetResponse,
        patternsResponse,
        balanceResponse,
      ] = await Promise.all([
        analyticsAPI.getSummary(startDate, endDate),
        analyticsAPI.getCategoryBreakdown('expense', startDate, endDate),
        analyticsAPI.getCategoryBreakdown('income', startDate, endDate),
        analyticsAPI.getMonthlyTrends(months),
        analyticsAPI.getBudgetSuggestions(3),
        analyticsAPI.getSpendingPatterns(6),
        analyticsAPI.getAccountBalance(),
      ]);

      setSummary(summaryResponse.data.summary);
      setExpenseBreakdown(expenseResponse.data.breakdown);
      setIncomeBreakdown(incomeResponse.data.breakdown);
      setMonthlyTrends(trendsResponse.data.trends);
      setBudgetSuggestions(budgetResponse.data.suggestions);
      setSpendingPatterns(patternsResponse.data);
      setAccountBalances(balanceResponse.data.accountBalances);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const dateRangeOptions = [
    { value: 'week', label: 'Last Week' },
    { value: 'month', label: 'Last Month' },
    { value: 'quarter', label: 'Last 3 Months' },
    { value: 'year', label: 'Last Year' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const balance = summary ? summary.income.total - summary.expense.total : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Insights into your spending patterns and financial trends
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Select
            options={dateRangeOptions}
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="w-48"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Income
                </p>
                <p className="text-2xl font-bold text-success-600">
                  {formatCurrency(summary?.income.total || 0, user?.currency)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {summary?.income.count || 0} transactions
                </p>
              </div>
              <div className="p-3 bg-success-100 dark:bg-success-900 rounded-full">
                <TrendingUp className="w-6 h-6 text-success-600 dark:text-success-400" />
              </div>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Total Expenses
                </p>
                <p className="text-2xl font-bold text-danger-600">
                  {formatCurrency(summary?.expense.total || 0, user?.currency)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {summary?.expense.count || 0} transactions
                </p>
              </div>
              <div className="p-3 bg-danger-100 dark:bg-danger-900 rounded-full">
                <TrendingDown className="w-6 h-6 text-danger-600 dark:text-danger-400" />
              </div>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Net Balance
                </p>
                <p className={`text-2xl font-bold ${balance >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                  {formatCurrency(balance, user?.currency)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {balance >= 0 ? 'Positive' : 'Negative'} balance
                </p>
              </div>
              <div className={`p-3 rounded-full ${balance >= 0 ? 'bg-success-100 dark:bg-success-900' : 'bg-danger-100 dark:bg-danger-900'}`}>
                <DollarSign className={`w-6 h-6 ${balance >= 0 ? 'text-success-600 dark:text-success-400' : 'text-danger-600 dark:text-danger-400'}`} />
              </div>
            </div>
          </Card.Body>
        </Card>

        <Card>
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  Savings Rate
                </p>
                <p className="text-2xl font-bold text-primary-600">
                  {summary?.income.total > 0 
                    ? `${((balance / summary.income.total) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  of income saved
                </p>
              </div>
              <div className="p-3 bg-primary-100 dark:bg-primary-900 rounded-full">
                <Target className="w-6 h-6 text-primary-600 dark:text-primary-400" />
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Expense Breakdown
            </h3>
          </Card.Header>
          <Card.Body>
            <ExpenseBreakdownChart data={expenseBreakdown} />
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Income Breakdown
            </h3>
          </Card.Header>
          <Card.Body>
            <IncomeBreakdownChart data={incomeBreakdown} />
          </Card.Body>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Monthly Trends
          </h3>
        </Card.Header>
        <Card.Body>
          <MonthlyTrendsChart data={monthlyTrends} />
        </Card.Body>
      </Card>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Account Balances
            </h3>
          </Card.Header>
          <Card.Body>
            <AccountBalance data={accountBalances} />
          </Card.Body>
        </Card>

        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Spending Patterns
            </h3>
          </Card.Header>
          <Card.Body>
            <SpendingPatterns data={spendingPatterns} />
          </Card.Body>
        </Card>
      </div>

      {/* Budget Suggestions */}
      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Budget Suggestions
          </h3>
        </Card.Header>
        <Card.Body>
          <BudgetSuggestions data={budgetSuggestions} />
        </Card.Body>
      </Card>
    </div>
  );
};

export default Analytics;
