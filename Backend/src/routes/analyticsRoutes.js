const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getCandidateAnalytics,
  getRecruiterAnalytics
} = require('../controllers/analyticsController');

const router = express.Router();

router.get('/candidate', protect, getCandidateAnalytics);
router.get('/recruiter', protect, getRecruiterAnalytics);

module.exports = router;