const Expense = require('../models/Expense');

// Only these fields may be set by the client (prevents mass-assignment).
const pick = ({ title, amount, category, date, note }) => {
  const data = { title, amount, category, date, note };
  Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
  return data;
};

// GET /api/expenses?category=Food&from=2026-01-01&to=2026-12-31
exports.getExpenses = async (req, res, next) => {
  try {
    const { category, from, to } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }
    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
};

// GET /api/expenses/summary -> total + per-category totals
exports.getSummary = async (req, res, next) => {
  try {
    const byCategory = await Expense.aggregate([
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    const total = byCategory.reduce((sum, c) => sum + c.total, 0);
    res.json({
      total: Math.round(total * 100) / 100,
      byCategory: byCategory.map((c) => ({
        category: c._id,
        total: Math.round(c.total * 100) / 100,
        count: c.count,
      })),
    });
  } catch (err) {
    next(err);
  }
};

exports.createExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create(pick(req.body));
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
};

exports.updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.json(expense);
  } catch (err) {
    next(err);
  }
};

exports.deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
};
