const express = require('express');
const { protect } = require('../middleware/auth');
const {
  generateQuestions,
  getLatestQuestions,
  getHistory
} = require('../controllers/interviewController');

const router = express.Router();

router.post('/generate', protect, generateQuestions);
router.get('/latest', protect, getLatestQuestions);
router.get('/history', protect, getHistory);

module.exports = router;