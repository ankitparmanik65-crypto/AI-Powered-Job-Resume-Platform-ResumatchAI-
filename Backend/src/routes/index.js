const express = require('express');
const authRoutes = require('./authRoutes');
const resumeRoutes = require('./resumeRoutes');
const jobRoutes = require('./jobRoutes');
const matchRoutes = require('./matchRoutes');
const applicationRoutes = require('./applicationRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const userRoutes = require('./userRoutes');
const notificationRoutes = require('./notificationRoutes');
const interviewRoutes = require('./interviewRoutes'); 
const coverLetterRoutes = require('./coverLetterRoutes'); 
const updatesRoutes = require('./updatesRoutes'); 

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/resume', resumeRoutes);
router.use('/jobs', jobRoutes);
router.use('/match', matchRoutes);
router.use('/applications', applicationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/interview', interviewRoutes); 
router.use('/cover-letter', coverLetterRoutes); 
router.use('/updates', updatesRoutes);


router.get('/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

module.exports = router;