const express = require('express');
const { protect } = require('../middleware/auth');
const {
  createJob,
  getJobs,
  getJob,
  getRecruiterJobs,
  updateJob,
  deleteJob,
  searchJobs
} = require('../controllers/jobController');

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/search', searchJobs);
router.get('/:id', getJob);

// Private routes (Recruiter only)
router.post('/', protect, createJob);
router.get('/recruiter/my-jobs', protect, getRecruiterJobs);
router.put('/:id', protect, updateJob);
router.delete('/:id', protect, deleteJob);

module.exports = router;