const express = require('express');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/summary
// @desc    Get financial summary for date range
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    const summary = await Transaction.getSummary(req.user._id, startDate, endDate);
    
    // Calculate balance
    const balance = summary.income.total - summary.expense.total;
    
    res.json({
      success: true,
      summary: {
        ...summary,
        balance
      }
    });
  } catch (error) {
    console.error('Get analytics summary error:', error);
    res.status(500).json({ message: 'Server error while fetching analytics summary' });
  }
});

// @route   GET /api/analytics/category-breakdown
// @desc    Get category breakdown for date range
// @access  Private
router.get('/category-breakdown', auth, async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    
    if (!type || !startDate || !endDate) {
      return res.status(400).json({ message: 'Type, start date and end date are required' });
    }

    if (!['expense', 'income'].includes(type)) {
      return res.status(400).json({ message: 'Type must be expense or income' });
    }

    const breakdown = await Transaction.getCategoryBreakdown(req.user._id, type, startDate, endDate);
    
    res.json({
      success: true,
      breakdown
    });
  } catch (error) {
    console.error('Get category breakdown error:', error);
    res.status(500).json({ message: 'Server error while fetching category breakdown' });
  }
});

// @route   GET /api/analytics/monthly-trends
// @desc    Get monthly income vs expense trends
// @access  Private
router.get('/monthly-trends', auth, async (req, res) => {
  try {
    const { months = 12 } = req.query;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const trends = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format data for charts
    const monthlyData = {};
    trends.forEach(trend => {
      const key = `${trend._id.year}-${trend._id.month.toString().padStart(2, '0')}`;
      if (!monthlyData[key]) {
        monthlyData[key] = { month: key, expense: 0, income: 0, transfer: 0 };
      }
      monthlyData[key][trend._id.type] = trend.total;
    });

    const formattedTrends = Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));

    res.json({
      success: true,
      trends: formattedTrends
    });
  } catch (error) {
    console.error('Get monthly trends error:', error);
    res.status(500).json({ message: 'Server error while fetching monthly trends' });
  }
});

// @route   GET /api/analytics/account-balance
// @desc    Get account balance summary
// @access  Private
router.get('/account-balance', auth, async (req, res) => {
  try {
    const accountBalances = await Transaction.aggregate([
      {
        $match: { user: req.user._id }
      },
      {
        $group: {
          _id: '$account',
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          totalExpense: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          },
          totalTransferIn: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$type', 'transfer'] }, { $eq: ['$toAccount', '$_id'] }] },
                '$amount',
                0
              ]
            }
          },
          totalTransferOut: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$type', 'transfer'] }, { $eq: ['$account', '$_id'] }] },
                '$amount',
                0
              ]
            }
          }
        }
      },
      {
        $project: {
          account: '$_id',
          balance: {
            $add: [
              '$totalIncome',
              '$totalTransferIn',
              { $subtract: ['$totalExpense', '$totalTransferOut'] }
            ]
          }
        }
      }
    ]);

    res.json({
      success: true,
      accountBalances
    });
  } catch (error) {
    console.error('Get account balance error:', error);
    res.status(500).json({ message: 'Server error while fetching account balance' });
  }
});

// @route   GET /api/analytics/budget-suggestions
// @desc    Get budget suggestions based on spending patterns
// @access  Private
router.get('/budget-suggestions', auth, async (req, res) => {
  try {
    const { months = 3 } = req.query;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    // Get average spending by category
    const categoryAverages = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          totalSpent: { $sum: '$amount' },
          transactionCount: { $sum: 1 },
          averageSpent: { $avg: '$amount' }
        }
      },
      {
        $sort: { totalSpent: -1 }
      }
    ]);

    // Calculate total average spending
    const totalAverage = categoryAverages.reduce((sum, cat) => sum + cat.totalSpent, 0) / parseInt(months);

    // Generate suggestions
    const suggestions = categoryAverages.map(category => {
      const monthlyAverage = category.totalSpent / parseInt(months);
      const percentage = (monthlyAverage / totalAverage) * 100;
      
      let suggestion = '';
      if (percentage > 30) {
        suggestion = 'High spending category - consider reducing expenses';
      } else if (percentage > 15) {
        suggestion = 'Moderate spending - monitor closely';
      } else {
        suggestion = 'Low spending category - well managed';
      }

      return {
        category: category._id,
        monthlyAverage,
        percentage: Math.round(percentage),
        suggestion,
        transactionCount: category.transactionCount
      };
    });

    res.json({
      success: true,
      suggestions,
      totalMonthlyAverage: totalAverage,
      period: `${months} months`
    });
  } catch (error) {
    console.error('Get budget suggestions error:', error);
    res.status(500).json({ message: 'Server error while fetching budget suggestions' });
  }
});

// @route   GET /api/analytics/spending-patterns
// @desc    Get spending patterns by day of week and time
// @access  Private
router.get('/spending-patterns', auth, async (req, res) => {
  try {
    const { months = 6 } = req.query;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    // Spending by day of week
    const dayOfWeekPattern = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: '$date' },
          totalSpent: { $sum: '$amount' },
          transactionCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);

    // Spending by hour of day
    const hourOfDayPattern = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $hour: '$date' },
          totalSpent: { $sum: '$amount' },
          transactionCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const formattedDayPattern = dayOfWeekPattern.map(item => ({
      day: dayNames[item._id - 1],
      totalSpent: item.totalSpent,
      transactionCount: item.transactionCount
    }));

    const formattedHourPattern = hourOfDayPattern.map(item => ({
      hour: item._id,
      totalSpent: item.totalSpent,
      transactionCount: item.transactionCount
    }));

    res.json({
      success: true,
      dayOfWeekPattern: formattedDayPattern,
      hourOfDayPattern: formattedHourPattern
    });
  } catch (error) {
    console.error('Get spending patterns error:', error);
    res.status(500).json({ message: 'Server error while fetching spending patterns' });
  }
});

module.exports = router;
