const express = require('express');
const { protect } = require('../middleware/auth');
const {
  generateForJob,
  getHistory,
  getLatestCoverLetter  
} = require('../controllers/coverLetterController');

const router = express.Router();

router.post('/generate', protect, generateForJob);
router.get('/history', protect, getHistory);
router.get('/latest', protect, getLatestCoverLetter);  

module.exports = router;