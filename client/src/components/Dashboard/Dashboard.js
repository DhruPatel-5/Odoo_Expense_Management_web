import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { transactionAPI, analyticsAPI } from '../../utils/api';
import { formatCurrency } from '../../utils/api';
import Card from '../UI/Card';
import LoadingSpinner from '../UI/LoadingSpinner';
import StatCard from './StatCard';
import RecentTransactions from './RecentTransactions';
import ExpenseChart from './ExpenseChart';
import MonthlyTrends from './MonthlyTrends';
import { TrendingUp, TrendingDown, DollarSign, ArrowRightLeft } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch data in parallel
      const [
        summaryResponse,
        recentResponse,
        expenseResponse,
        trendsResponse,
      ] = await Promise.all([
        transactionAPI.getSummary(),
        transactionAPI.getRecent(5),
        analyticsAPI.getCategoryBreakdown('expense', getDateRange().startDate, getDateRange().endDate),
        analyticsAPI.getMonthlyTrends(6),
      ]);

      setSummary(summaryResponse.data.summary);
      setRecentTransactions(recentResponse.data.transactions);
      setExpenseBreakdown(expenseResponse.data.breakdown);
      setMonthlyTrends(trendsResponse.data.trends);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDateRange = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    return {
      startDate: startOfMonth.toISOString().split('T')[0],
      endDate: endOfMonth.toISOString().split('T')[0],
    };
  };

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
      {/* Welcome message */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Here's an overview of your financial activity this month.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Income"
          value={formatCurrency(summary?.income.total || 0, user?.currency)}
          change={summary?.income.count || 0}
          changeLabel="transactions"
          icon={TrendingUp}
          color="success"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary?.expense.total || 0, user?.currency)}
          change={summary?.expense.count || 0}
          changeLabel="transactions"
          icon={TrendingDown}
          color="danger"
        />
        <StatCard
          title="Net Balance"
          value={formatCurrency(balance, user?.currency)}
          change={balance >= 0 ? 'positive' : 'negative'}
          changeLabel="this month"
          icon={DollarSign}
          color={balance >= 0 ? 'success' : 'danger'}
        />
        <StatCard
          title="Transfers"
          value={formatCurrency(summary?.transfer.total || 0, user?.currency)}
          change={summary?.transfer.count || 0}
          changeLabel="transactions"
          icon={ArrowRightLeft}
          color="primary"
        />
      </div>

      {/* Charts and recent transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense breakdown chart */}
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Expense Breakdown
            </h3>
          </Card.Header>
          <Card.Body>
            <ExpenseChart data={expenseBreakdown} />
          </Card.Body>
        </Card>

        {/* Recent transactions */}
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Recent Transactions
            </h3>
          </Card.Header>
          <Card.Body>
            <RecentTransactions transactions={recentTransactions} />
          </Card.Body>
        </Card>
      </div>

      {/* Monthly trends */}
      <Card>
        <Card.Header>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Monthly Trends (Last 6 Months)
          </h3>
        </Card.Header>
        <Card.Body>
          <MonthlyTrends data={monthlyTrends} />
        </Card.Body>
      </Card>
    </div>
  );
};

export default Dashboard;
