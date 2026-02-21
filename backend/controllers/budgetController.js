const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

exports.getBudgets = async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const m = Number(month) || now.getMonth() + 1;
    const y = Number(year) || now.getFullYear();

    const budgets = await Budget.find({ user: req.user._id, month: m, year: y });

    // Get spending per category for the month
    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);
    const transactions = await Transaction.find({
      user: req.user._id, type: 'expense',
      date: { $gte: startDate, $lte: endDate }
    });

    const spending = {};
    transactions.forEach(t => { spending[t.category] = (spending[t.category] || 0) + t.amount; });

    const budgetsWithSpending = budgets.map(b => ({
      ...b.toObject(),
      spent: spending[b.category] || 0,
      percentage: b.amount > 0 ? ((spending[b.category] || 0) / b.amount) * 100 : 0,
      exceeded: (spending[b.category] || 0) > b.amount
    }));

    res.json({ success: true, data: budgetsWithSpending });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.upsertBudget = async (req, res) => {
  try {
    const { category, amount, month, year } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month, year },
      { amount },
      { upsert: true, new: true, runValidators: true }
    );
    res.json({ success: true, data: budget });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found' });
    if (budget.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    await budget.deleteOne();
    res.json({ success: true, message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
