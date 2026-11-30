const express = require('express');
const { protect } = require('../middleware/auth');
const upload = require('../config/multer');
const {
  uploadResume,
  getResume,
  deleteResume,
  getResumeFeedback,
  getLearningRecommendations
} = require('../controllers/resumeController');

const router = express.Router();

// Resume CRUD
router.post('/upload', protect, upload.single('resume'), uploadResume);
router.get('/', protect, getResume);
router.delete('/', protect, deleteResume);

// AI Features
router.post('/feedback', protect, getResumeFeedback);
router.post('/learning', protect, getLearningRecommendations);

module.exports = router;