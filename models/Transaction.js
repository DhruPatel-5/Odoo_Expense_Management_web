const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['expense', 'income', 'transfer'],
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  category: {
    type: String,
    required: [true, 'Category is required']
  },
  account: {
    type: String,
    required: [true, 'Account is required']
  },
  toAccount: {
    type: String,
    required: function() {
      return this.type === 'transfer';
    }
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters']
  },
  tags: [{
    type: String,
    trim: true
  }],
  recurring: {
    isRecurring: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly']
    },
    endDate: Date,
    nextDue: Date
  }
}, {
  timestamps: true
});

// Index for better query performance
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, type: 1, date: -1 });
transactionSchema.index({ user: 1, category: 1, date: -1 });

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  return this.amount.toFixed(2);
});

// Method to get transaction summary
transactionSchema.statics.getSummary = async function(userId, startDate, endDate) {
  const matchStage = {
    user: mongoose.Types.ObjectId(userId),
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  };

  const summary = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    }
  ]);

  const result = {
    expense: { total: 0, count: 0 },
    income: { total: 0, count: 0 },
    transfer: { total: 0, count: 0 }
  };

  summary.forEach(item => {
    result[item._id] = {
      total: item.total,
      count: item.count
    };
  });

  return result;
};

// Method to get category breakdown
transactionSchema.statics.getCategoryBreakdown = async function(userId, type, startDate, endDate) {
  const matchStage = {
    user: mongoose.Types.ObjectId(userId),
    type: type,
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  };

  return await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $sort: { total: -1 } }
  ]);
};

module.exports = mongoose.model('Transaction', transactionSchema);
