const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('theme').optional().isIn(['light', 'dark']).withMessage('Theme must be light or dark'),
  body('currency').optional().isIn(['USD', 'INR', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY']).withMessage('Invalid currency')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, theme, currency } = req.body;
    const updateFields = {};

    if (name) updateFields.name = name;
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email is already taken' });
      }
      updateFields.email = email;
    }
    if (theme) updateFields.theme = theme;
    if (currency) updateFields.currency = currency;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateFields,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        theme: user.theme,
        currency: user.currency,
        categories: user.categories,
        accounts: user.accounts
      }
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
});

// @route   PUT /api/users/password
// @desc    Update user password
// @access  Private
router.put('/password', auth, [
  body('currentPassword').exists().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id);
    
    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password update error:', error);
    res.status(500).json({ message: 'Server error during password update' });
  }
});

// @route   POST /api/users/categories
// @desc    Add new category
// @access  Private
router.post('/categories', auth, [
  body('name').trim().isLength({ min: 1 }).withMessage('Category name is required'),
  body('type').isIn(['expense', 'income']).withMessage('Type must be expense or income'),
  body('color').optional().isHexColor().withMessage('Color must be a valid hex color')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, type, color = '#3B82F6' } = req.body;

    // Check if category already exists
    const existingCategory = req.user.categories.find(
      cat => cat.name.toLowerCase() === name.toLowerCase() && cat.type === type
    );
    
    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const newCategory = { name, type, color };
    req.user.categories.push(newCategory);
    await req.user.save();

    res.json({
      success: true,
      category: newCategory,
      message: 'Category added successfully'
    });
  } catch (error) {
    console.error('Add category error:', error);
    res.status(500).json({ message: 'Server error during category addition' });
  }
});

// @route   DELETE /api/users/categories/:categoryId
// @desc    Delete category
// @access  Private
router.delete('/categories/:categoryId', auth, async (req, res) => {
  try {
    const { categoryId } = req.params;
    
    req.user.categories = req.user.categories.filter(
      cat => cat._id.toString() !== categoryId
    );
    
    await req.user.save();

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error during category deletion' });
  }
});

// @route   POST /api/users/accounts
// @desc    Add new account
// @access  Private
router.post('/accounts', auth, [
  body('name').trim().isLength({ min: 1 }).withMessage('Account name is required'),
  body('type').isIn(['cash', 'bank', 'credit', 'digital']).withMessage('Invalid account type'),
  body('balance').optional().isNumeric().withMessage('Balance must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, type, balance = 0 } = req.body;

    // Check if account already exists
    const existingAccount = req.user.accounts.find(
      acc => acc.name.toLowerCase() === name.toLowerCase()
    );
    
    if (existingAccount) {
      return res.status(400).json({ message: 'Account already exists' });
    }

    const newAccount = { name, type, balance };
    req.user.accounts.push(newAccount);
    await req.user.save();

    res.json({
      success: true,
      account: newAccount,
      message: 'Account added successfully'
    });
  } catch (error) {
    console.error('Add account error:', error);
    res.status(500).json({ message: 'Server error during account addition' });
  }
});

// @route   DELETE /api/users/accounts/:accountId
// @desc    Delete account
// @access  Private
router.delete('/accounts/:accountId', auth, async (req, res) => {
  try {
    const { accountId } = req.params;
    
    req.user.accounts = req.user.accounts.filter(
      acc => acc._id.toString() !== accountId
    );
    
    await req.user.save();

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Server error during account deletion' });
  }
});

module.exports = router;
