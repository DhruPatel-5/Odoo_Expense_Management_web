const express = require('express');
const ExcelJS = require('exceljs');
const puppeteer = require('puppeteer');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/export/transactions/excel
// @desc    Export transactions to Excel
// @access  Private
router.get('/transactions/excel', auth, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    
    const query = { user: req.user._id };
    if (startDate) query.date = { $gte: new Date(startDate) };
    if (endDate) {
      if (query.date) {
        query.date.$lte = new Date(endDate);
      } else {
        query.date = { $lte: new Date(endDate) };
      }
    }
    if (type) query.type = type;

    const transactions = await Transaction.find(query).sort({ date: -1 });

    // Create workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Transactions');

    // Define columns
    worksheet.columns = [
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Type', key: 'type', width: 10 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Account', key: 'account', width: 15 },
      { header: 'To Account', key: 'toAccount', width: 15 },
      { header: 'Notes', key: 'notes', width: 30 }
    ];

    // Add data
    transactions.forEach(transaction => {
      worksheet.addRow({
        date: transaction.date.toLocaleDateString(),
        type: transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1),
        amount: transaction.amount,
        category: transaction.category,
        account: transaction.account,
        toAccount: transaction.toAccount || '',
        notes: transaction.notes || ''
      });
    });

    // Style the header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.xlsx');

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export Excel error:', error);
    res.status(500).json({ message: 'Server error while exporting to Excel' });
  }
});

// @route   GET /api/export/transactions/pdf
// @desc    Export transactions to PDF
// @access  Private
router.get('/transactions/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate, type } = req.query;
    
    const query = { user: req.user._id };
    if (startDate) query.date = { $gte: new Date(startDate) };
    if (endDate) {
      if (query.date) {
        query.date.$lte = new Date(endDate);
      } else {
        query.date = { $lte: new Date(endDate) };
      }
    }
    if (type) query.type = type;

    const transactions = await Transaction.find(query).sort({ date: -1 });

    // Generate HTML content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Transaction Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #333; text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .expense { color: #dc3545; }
          .income { color: #28a745; }
          .transfer { color: #007bff; }
          .summary { margin-top: 30px; padding: 20px; background-color: #f8f9fa; }
        </style>
      </head>
      <body>
        <h1>Transaction Report</h1>
        <p><strong>User:</strong> ${req.user.name}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
        ${startDate ? `<p><strong>From:</strong> ${new Date(startDate).toLocaleDateString()}</p>` : ''}
        ${endDate ? `<p><strong>To:</strong> ${new Date(endDate).toLocaleDateString()}</p>` : ''}
        
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Account</th>
              <th>To Account</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            ${transactions.map(transaction => `
              <tr>
                <td>${transaction.date.toLocaleDateString()}</td>
                <td class="${transaction.type}">${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</td>
                <td>${transaction.amount.toFixed(2)}</td>
                <td>${transaction.category}</td>
                <td>${transaction.account}</td>
                <td>${transaction.toAccount || ''}</td>
                <td>${transaction.notes || ''}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="summary">
          <h3>Summary</h3>
          <p><strong>Total Transactions:</strong> ${transactions.length}</p>
          <p><strong>Total Expenses:</strong> ${transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0).toFixed(2)}</p>
          <p><strong>Total Income:</strong> ${transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0).toFixed(2)}</p>
          <p><strong>Total Transfers:</strong> ${transactions.filter(t => t.type === 'transfer').reduce((sum, t) => sum + t.amount, 0).toFixed(2)}</p>
        </div>
      </body>
      </html>
    `;

    // Generate PDF using Puppeteer
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent(htmlContent);
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    await browser.close();

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.pdf');

    res.send(pdfBuffer);
  } catch (error) {
    console.error('Export PDF error:', error);
    res.status(500).json({ message: 'Server error while exporting to PDF' });
  }
});

// @route   GET /api/export/balance-sheet/excel
// @desc    Export balance sheet to Excel
// @access  Private
router.get('/balance-sheet/excel', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { user: req.user._id };
    if (startDate) query.date = { $gte: new Date(startDate) };
    if (endDate) {
      if (query.date) {
        query.date.$lte = new Date(endDate);
      } else {
        query.date = { $lte: new Date(endDate) };
      }
    }

    // Get summary data
    const summary = await Transaction.getSummary(req.user._id, startDate || new Date(0), endDate || new Date());
    
    // Get category breakdown
    const expenseBreakdown = await Transaction.getCategoryBreakdown(req.user._id, 'expense', startDate || new Date(0), endDate || new Date());
    const incomeBreakdown = await Transaction.getCategoryBreakdown(req.user._id, 'income', startDate || new Date(0), endDate || new Date());

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    
    // Summary sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Count', key: 'count', width: 10 }
    ];

    summarySheet.addRow({ category: 'Total Income', amount: summary.income.total, count: summary.income.count });
    summarySheet.addRow({ category: 'Total Expenses', amount: summary.expense.total, count: summary.expense.count });
    summarySheet.addRow({ category: 'Total Transfers', amount: summary.transfer.total, count: summary.transfer.count });
    summarySheet.addRow({ category: 'Net Balance', amount: summary.income.total - summary.expense.total, count: '' });

    // Expense breakdown sheet
    const expenseSheet = workbook.addWorksheet('Expense Breakdown');
    expenseSheet.columns = [
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Count', key: 'count', width: 10 },
      { header: 'Percentage', key: 'percentage', width: 15 }
    ];

    expenseBreakdown.forEach(item => {
      const percentage = ((item.total / summary.expense.total) * 100).toFixed(2);
      expenseSheet.addRow({
        category: item._id,
        amount: item.total,
        count: item.count,
        percentage: `${percentage}%`
      });
    });

    // Income breakdown sheet
    const incomeSheet = workbook.addWorksheet('Income Breakdown');
    incomeSheet.columns = [
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Amount', key: 'amount', width: 15 },
      { header: 'Count', key: 'count', width: 10 },
      { header: 'Percentage', key: 'percentage', width: 15 }
    ];

    incomeBreakdown.forEach(item => {
      const percentage = ((item.total / summary.income.total) * 100).toFixed(2);
      incomeSheet.addRow({
        category: item._id,
        amount: item.total,
        count: item.count,
        percentage: `${percentage}%`
      });
    });

    // Style headers
    [summarySheet, expenseSheet, incomeSheet].forEach(sheet => {
      sheet.getRow(1).font = { bold: true };
      sheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=balance-sheet.xlsx');

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export balance sheet error:', error);
    res.status(500).json({ message: 'Server error while exporting balance sheet' });
  }
});

// @route   GET /api/export/reports/pdf
// @desc    Export comprehensive report to PDF
// @access  Private
router.get('/reports/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { user: req.user._id };
    if (startDate) query.date = { $gte: new Date(startDate) };
    if (endDate) {
      if (query.date) {
        query.date.$lte = new Date(endDate);
      } else {
        query.date = { $lte: new Date(endDate) };
      }
    }

    // Get data for report
    const summary = await Transaction.getSummary(req.user._id, startDate || new Date(0), endDate || new Date());
    const expenseBreakdown = await Transaction.getCategoryBreakdown(req.user._id, 'expense', startDate || new Date(0), endDate || new Date());
    const incomeBreakdown = await Transaction.getCategoryBreakdown(req.user._id, 'income', startDate || new Date(0), endDate || new Date());
    const recentTransactions = await Transaction.find(query).sort({ date: -1 }).limit(10);

    // Generate HTML content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Financial Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
          h1 { color: #333; text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; }
          h2 { color: #555; margin-top: 30px; }
          .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
          .summary-card { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; }
          .summary-card h3 { margin: 0 0 10px 0; color: #333; }
          .summary-card .amount { font-size: 24px; font-weight: bold; }
          .income { color: #28a745; }
          .expense { color: #dc3545; }
          .balance { color: #007bff; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .breakdown { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 20px 0; }
          .breakdown-section { background: #f8f9fa; padding: 20px; border-radius: 8px; }
          .breakdown-item { display: flex; justify-content: space-between; margin: 10px 0; padding: 8px; background: white; border-radius: 4px; }
          .page-break { page-break-before: always; }
        </style>
      </head>
      <body>
        <h1>Financial Report</h1>
        <p><strong>User:</strong> ${req.user.name}</p>
        <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
        ${startDate ? `<p><strong>Period:</strong> ${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}</p>` : ''}
        
        <div class="summary-grid">
          <div class="summary-card">
            <h3>Total Income</h3>
            <div class="amount income">${summary.income.total.toFixed(2)}</div>
            <p>${summary.income.count} transactions</p>
          </div>
          <div class="summary-card">
            <h3>Total Expenses</h3>
            <div class="amount expense">${summary.expense.total.toFixed(2)}</div>
            <p>${summary.expense.count} transactions</p>
          </div>
          <div class="summary-card">
            <h3>Net Balance</h3>
            <div class="amount balance">${(summary.income.total - summary.expense.total).toFixed(2)}</div>
            <p>Income - Expenses</p>
          </div>
          <div class="summary-card">
            <h3>Total Transfers</h3>
            <div class="amount">${summary.transfer.total.toFixed(2)}</div>
            <p>${summary.transfer.count} transactions</p>
          </div>
        </div>

        <div class="breakdown">
          <div class="breakdown-section">
            <h2>Expense Breakdown</h2>
            ${expenseBreakdown.map(item => `
              <div class="breakdown-item">
                <span>${item._id}</span>
                <span>${item.total.toFixed(2)} (${item.count})</span>
              </div>
            `).join('')}
          </div>
          <div class="breakdown-section">
            <h2>Income Breakdown</h2>
            ${incomeBreakdown.map(item => `
              <div class="breakdown-item">
                <span>${item._id}</span>
                <span>${item.total.toFixed(2)} (${item.count})</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="page-break">
          <h2>Recent Transactions</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Category</th>
                <th>Account</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              ${recentTransactions.map(transaction => `
                <tr>
                  <td>${transaction.date.toLocaleDateString()}</td>
                  <td class="${transaction.type}">${transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}</td>
                  <td>${transaction.amount.toFixed(2)}</td>
                  <td>${transaction.category}</td>
                  <td>${transaction.account}</td>
                  <td>${transaction.notes || ''}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    // Generate PDF using Puppeteer
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent(htmlContent);
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20px',
        right: '20px',
        bottom: '20px',
        left: '20px'
      }
    });

    await browser.close();

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=financial-report.pdf');

    res.send(pdfBuffer);
  } catch (error) {
    console.error('Export report error:', error);
    res.status(500).json({ message: 'Server error while exporting report' });
  }
});

module.exports = router;
