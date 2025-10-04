// Utility function to format currency with proper locale support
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

export default formatCurrency;
