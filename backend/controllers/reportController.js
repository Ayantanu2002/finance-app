const Transaction = require('../models/Transaction');

exports.getMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const m = Number(month) || now.getMonth() + 1;
    const y = Number(year) || now.getFullYear();
    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      user: req.user._id, date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });

    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const categoryBreakdown = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
    });

    res.json({ success: true, data: { income, expenses, savings: income - expenses, categoryBreakdown, transactions } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getYearlyReport = async (req, res) => {
  try {
    const { year } = req.query;
    const y = Number(year) || new Date().getFullYear();
    const startDate = new Date(y, 0, 1);
    const endDate = new Date(y, 11, 31, 23, 59, 59);

    const transactions = await Transaction.find({
      user: req.user._id, date: { $gte: startDate, $lte: endDate }
    });

    const monthly = Array.from({ length: 12 }, (_, i) => {
      const txns = transactions.filter(t => new Date(t.date).getMonth() === i);
      return {
        month: new Date(y, i, 1).toLocaleString('default', { month: 'long' }),
        income: txns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expenses: txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
      };
    });

    const totalIncome = monthly.reduce((s, m) => s + m.income, 0);
    const totalExpenses = monthly.reduce((s, m) => s + m.expenses, 0);

    res.json({ success: true, data: { totalIncome, totalExpenses, savings: totalIncome - totalExpenses, monthly } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { user: req.user._id };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const transactions = await Transaction.find(filter).sort({ date: -1 });

    const csvRows = [['Date', 'Type', 'Category', 'Amount', 'Note']];
    transactions.forEach(t => {
      csvRows.push([
        new Date(t.date).toLocaleDateString(),
        t.type,
        t.category,
        t.amount,
        t.note || ''
      ]);
    });

    const csvContent = csvRows.map(row => row.map(v => `"${v}"`).join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
    res.send(csvContent);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
