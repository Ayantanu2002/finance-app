const express = require('express');
const { getMonthlyReport, getYearlyReport, exportCSV } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/monthly', getMonthlyReport);
router.get('/yearly', getYearlyReport);
router.get('/export/csv', exportCSV);

module.exports = router;
