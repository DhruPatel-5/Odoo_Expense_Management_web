const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  theme: {
    type: String,
    enum: ['light', 'dark'],
    default: 'light'
  },
  currency: {
    type: String,
    enum: ['USD', 'INR', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY'],
    default: 'USD'
  },
  categories: [{
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['expense', 'income'],
      required: true
    },
    color: {
      type: String,
      default: '#3B82F6'
    }
  }],
  accounts: [{
    name: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['cash', 'bank', 'credit', 'digital'],
      default: 'cash'
    },
    balance: {
      type: Number,
      default: 0
    }
  }]
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Initialize default categories and accounts
userSchema.pre('save', function(next) {
  if (this.isNew) {
    // Default expense categories
    const defaultExpenseCategories = [
      { name: 'Food', type: 'expense', color: '#EF4444' },
      { name: 'Social', type: 'expense', color: '#F59E0B' },
      { name: 'Beauty', type: 'expense', color: '#EC4899' },
      { name: 'Education', type: 'expense', color: '#8B5CF6' },
      { name: 'Transport', type: 'expense', color: '#06B6D4' },
      { name: 'Apparel', type: 'expense', color: '#10B981' }
    ];

    // Default income categories
    const defaultIncomeCategories = [
      { name: 'Salary', type: 'income', color: '#059669' },
      { name: 'Freelance', type: 'income', color: '#0D9488' },
      { name: 'Investment', type: 'income', color: '#0891B2' },
      { name: 'Gift', type: 'income', color: '#7C3AED' }
    ];

    // Default accounts
    const defaultAccounts = [
      { name: 'Cash', type: 'cash', balance: 0 },
      { name: 'GPay', type: 'digital', balance: 0 },
      { name: 'Card', type: 'credit', balance: 0 }
    ];

    this.categories = [...defaultExpenseCategories, ...defaultIncomeCategories];
    this.accounts = defaultAccounts;
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
