const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/transactions
// @desc    Get all transactions for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type, category, account, startDate, endDate } = req.query;
    
    const query = { user: req.user._id };
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (account) query.account = account;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error while fetching transactions' });
  }
});

// @route   GET /api/transactions/:id
// @desc    Get single transaction
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ success: true, transaction });
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ message: 'Server error while fetching transaction' });
  }
});

// @route   POST /api/transactions
// @desc    Create new transaction
// @access  Private
router.post('/', auth, [
  body('type').isIn(['expense', 'income', 'transfer']).withMessage('Type must be expense, income, or transfer'),
  body('amount').isNumeric().isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('category').trim().isLength({ min: 1 }).withMessage('Category is required'),
  body('account').trim().isLength({ min: 1 }).withMessage('Account is required'),
  body('toAccount').optional().trim().isLength({ min: 1 }).withMessage('To account is required for transfers'),
  body('date').optional().isISO8601().withMessage('Date must be a valid date'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, amount, category, account, toAccount, date, notes, tags, recurring } = req.body;

    // Validate that category exists for user
    const categoryExists = req.user.categories.find(
      cat => cat.name === category && cat.type === type
    );
    if (!categoryExists) {
      return res.status(400).json({ message: 'Invalid category for this transaction type' });
    }

    // Validate that account exists for user
    const accountExists = req.user.accounts.find(acc => acc.name === account);
    if (!accountExists) {
      return res.status(400).json({ message: 'Invalid account' });
    }

    // For transfers, validate toAccount
    if (type === 'transfer') {
      if (!toAccount) {
        return res.status(400).json({ message: 'To account is required for transfers' });
      }
      const toAccountExists = req.user.accounts.find(acc => acc.name === toAccount);
      if (!toAccountExists) {
        return res.status(400).json({ message: 'Invalid to account' });
      }
    }

    const transaction = new Transaction({
      user: req.user._id,
      type,
      amount,
      category,
      account,
      toAccount: type === 'transfer' ? toAccount : undefined,
      date: date ? new Date(date) : new Date(),
      notes,
      tags,
      recurring
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      transaction,
      message: 'Transaction created successfully'
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error while creating transaction' });
  }
});

// @route   PUT /api/transactions/:id
// @desc    Update transaction
// @access  Private
router.put('/:id', auth, [
  body('type').optional().isIn(['expense', 'income', 'transfer']).withMessage('Type must be expense, income, or transfer'),
  body('amount').optional().isNumeric().isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('category').optional().trim().isLength({ min: 1 }).withMessage('Category is required'),
  body('account').optional().trim().isLength({ min: 1 }).withMessage('Account is required'),
  body('toAccount').optional().trim().isLength({ min: 1 }).withMessage('To account is required for transfers'),
  body('date').optional().isISO8601().withMessage('Date must be a valid date'),
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    const { type, amount, category, account, toAccount, date, notes, tags, recurring } = req.body;

    // Validate category if provided
    if (category && type) {
      const categoryExists = req.user.categories.find(
        cat => cat.name === category && cat.type === type
      );
      if (!categoryExists) {
        return res.status(400).json({ message: 'Invalid category for this transaction type' });
      }
    }

    // Validate account if provided
    if (account) {
      const accountExists = req.user.accounts.find(acc => acc.name === account);
      if (!accountExists) {
        return res.status(400).json({ message: 'Invalid account' });
      }
    }

    // For transfers, validate toAccount
    if (type === 'transfer' && toAccount) {
      const toAccountExists = req.user.accounts.find(acc => acc.name === toAccount);
      if (!toAccountExists) {
        return res.status(400).json({ message: 'Invalid to account' });
      }
    }

    // Update fields
    if (type !== undefined) transaction.type = type;
    if (amount !== undefined) transaction.amount = amount;
    if (category !== undefined) transaction.category = category;
    if (account !== undefined) transaction.account = account;
    if (toAccount !== undefined) transaction.toAccount = toAccount;
    if (date !== undefined) transaction.date = new Date(date);
    if (notes !== undefined) transaction.notes = notes;
    if (tags !== undefined) transaction.tags = tags;
    if (recurring !== undefined) transaction.recurring = recurring;

    await transaction.save();

    res.json({
      success: true,
      transaction,
      message: 'Transaction updated successfully'
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ message: 'Server error while updating transaction' });
  }
});

// @route   DELETE /api/transactions/:id
// @desc    Delete transaction
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error while deleting transaction' });
  }
});

// @route   GET /api/transactions/summary/current-month
// @desc    Get current month summary
// @access  Private
router.get('/summary/current-month', auth, async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const summary = await Transaction.getSummary(req.user._id, startOfMonth, endOfMonth);

    res.json({ success: true, summary });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ message: 'Server error while fetching summary' });
  }
});

// @route   GET /api/transactions/recent
// @desc    Get recent transactions
// @access  Private
router.get('/recent', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .exec();

    res.json({ success: true, transactions });
  } catch (error) {
    console.error('Get recent transactions error:', error);
    res.status(500).json({ message: 'Server error while fetching recent transactions' });
  }
});

module.exports = router;
