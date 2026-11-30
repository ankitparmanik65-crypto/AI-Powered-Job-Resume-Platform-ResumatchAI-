const express = require('express');
const { protect } = require('../middleware/auth');
const {
  saveJob,
  unsaveJob,
  getSavedJobs,
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus
} = require('../controllers/applicationController');

const router = express.Router();

// Saved Jobs
router.post('/save/:jobId', protect, saveJob);
router.delete('/save/:jobId', protect, unsaveJob);
router.get('/saved', protect, getSavedJobs);

// Applications
router.post('/apply/:jobId', protect, applyToJob);
router.get('/my', protect, getMyApplications);
router.get('/job/:jobId', protect, getJobApplications);
router.put('/:applicationId/status', protect, updateApplicationStatus);

module.exports = router;