const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getJobMatch,
  getAllMatches,
  getATSScore
} = require('../controllers/matchController');

const router = express.Router();

router.post('/:jobId', protect, getJobMatch);
router.get('/all', protect, getAllMatches);
router.get('/ats', protect, getATSScore);

module.exports = router;