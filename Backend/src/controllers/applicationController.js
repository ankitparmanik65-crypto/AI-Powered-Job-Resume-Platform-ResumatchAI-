const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { createNotification } = require('./notificationController');

// ============ SAVE JOB ============

// @desc    Save a job
// @route   POST /api/applications/save/:jobId
// @access  Private
exports.saveJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Ensure savedJobs array exists
    if (!user.savedJobs) {
      user.savedJobs = [];
    }

    const alreadySaved = user.savedJobs.some(
      saved => saved.jobId && saved.jobId.toString() === req.params.jobId
    );

    if (alreadySaved) {
      return res.status(400).json({
        success: false,
        message: 'Job already saved'
      });
    }

    user.savedJobs.push({
      jobId: req.params.jobId,
      savedAt: new Date()
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Job saved successfully'
    });
  } catch (error) {
    console.error('Save Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Unsave a job
// @route   DELETE /api/applications/save/:jobId
// @access  Private
exports.unsaveJob = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.savedJobs) {
      user.savedJobs = [];
    }

    user.savedJobs = user.savedJobs.filter(
      saved => saved.jobId && saved.jobId.toString() !== req.params.jobId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Job unsaved successfully'
    });
  } catch (error) {
    console.error('Unsave Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get saved jobs
// @route   GET /api/applications/saved
// @access  Private
exports.getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('savedJobs.jobId');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✅ Filter out null jobIds (deleted jobs) and format safely
    const savedJobs = (user.savedJobs || [])
      .filter(saved => saved && saved.jobId !== null && saved.jobId !== undefined)
      .map(saved => ({
        ...saved.jobId.toObject(),
        savedAt: saved.savedAt
      }));

    // ✅ Auto-clean deleted jobs from user's savedJobs
    if (savedJobs.length !== (user.savedJobs?.length || 0)) {
      user.savedJobs = user.savedJobs.filter(
        saved => saved && saved.jobId !== null && saved.jobId !== undefined
      );
      await user.save();
      console.log('🧹 Cleaned up deleted jobs from savedJobs');
    }

    res.status(200).json({
      success: true,
      count: savedJobs.length,
      data: savedJobs
    });
  } catch (error) {
    console.error('Get Saved Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============ APPLY TO JOB ============

// @desc    Apply to a job
// @route   POST /api/applications/apply/:jobId
// @access  Private
exports.applyToJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      jobId: req.params.jobId,
      userId: req.user.id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job'
      });
    }

    // Check if user has resume
    const user = await User.findById(req.user.id);
    if (!user.resume || !user.resume.fileName) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your resume first'
      });
    }

    // Create application
    const application = await Application.create({
      jobId: req.params.jobId,
      userId: req.user.id,
      coverLetter: req.body.coverLetter || '',
      status: 'Pending'
    });

    // Increment application count
    job.applicationCount = (job.applicationCount || 0) + 1;
    await job.save();

    // ✅ NOTIFY RECRUITER with specific jobId in link
    const notification = await createNotification(job.postedBy, {
      type: 'new_job',
      title: '📬 New Application Received',
      message: `${user.name} applied for ${job.title}`,
      link: `/recruiter/dashboard?jobId=${job._id}`, // ✅ UPDATED: Specific job
      metadata: {
        applicationId: application._id,
        jobId: job._id,
        applicantId: user._id
      }
    });

    // ✅ EMIT VIA SOCKET.IO
    const io = req.app.get('io');
    if (io && notification) {
      io.sendNotification(job.postedBy.toString(), {
        _id: notification._id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        link: notification.link,
        createdAt: notification.createdAt
      });
    }

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    console.error('Apply to Job Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my applications
// @route   GET /api/applications/my
// @access  Private
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.id })
      .populate('jobId')
      .sort({ appliedAt: -1 });

    // Filter out applications with deleted jobs
    const validApplications = applications.filter(app => app.jobId !== null);

    res.status(200).json({
      success: true,
      count: validApplications.length,
      data: validApplications
    });
  } catch (error) {
    console.error('Get My Applications Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get applications for a job (Recruiter)
// @route   GET /api/applications/job/:jobId
// @access  Private (Recruiter only)
exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view these applications'
      });
    }

    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('userId', 'name email skills resume')
      .sort({ appliedAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Get Job Applications Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update application status (Recruiter)
// @route   PUT /api/applications/:applicationId/status
// @access  Private (Recruiter only)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const application = await Application.findById(req.params.applicationId)
      .populate('jobId');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    const job = await Job.findById(application.jobId);
    if (!job || job.postedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this application'
      });
    }

    application.status = status || application.status;
    application.notes = notes || application.notes;
    
    if (['Reviewed', 'Shortlisted', 'Rejected', 'Hired'].includes(status)) {
      application.reviewedAt = new Date();
    }

    await application.save();

    // ✅ CREATE NOTIFICATION
    const statusMessages = {
      Reviewed: 'Your application is being reviewed',
      Shortlisted: '🎉 Congratulations! You have been shortlisted',
      Rejected: 'Your application was not selected',
      Hired: '🎊 Congratulations! You have been hired'
    };

    const notification = await createNotification(application.userId, {
      type: 'application_status',
      title: `Application ${status}`,
      message: `${statusMessages[status] || `Your application status changed to ${status}`} for ${job.title} at ${job.company}`,
      link: `/applications`,
      metadata: {
        applicationId: application._id,
        jobId: job._id,
        status
      }
    });

    // ✅ EMIT VIA SOCKET.IO
    const io = req.app.get('io');
    if (io && notification) {
      io.sendNotification(application.userId.toString(), {
        _id: notification._id,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        link: notification.link,
        createdAt: notification.createdAt
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: application
    });
  } catch (error) {
    console.error('Update Application Status Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};