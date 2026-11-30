const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getCandidateStats,
  getRecruiterStats
} = require('../controllers/dashboardController');

const router = express.Router();

router.get('/candidate', protect, getCandidateStats);
router.get('/recruiter', protect, getRecruiterStats);

module.exports = router;