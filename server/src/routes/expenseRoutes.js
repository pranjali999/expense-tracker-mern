const express = require('express');
const c = require('../controllers/expenseController');
const validateId = require('../middleware/validateId');

const router = express.Router();

router.get('/summary', c.getSummary); // must be before '/:id'
router.route('/').get(c.getExpenses).post(c.createExpense);
router.route('/:id').put(validateId, c.updateExpense).delete(validateId, c.deleteExpense);

module.exports = router;
