const User = require('../models/User');
const Job = require('../models/Job');
const { generateCoverLetter } = require('../services/groqaiService');

// @desc    Generate cover letter for a job
// @route   POST /api/cover-letter/generate
// @access  Private
exports.generateForJob = async (req, res) => {
  try {
    const { jobId, tone = 'Professional', length = 'Medium' } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required'
      });
    }

    // Get user and job
    const user = await User.findById(req.user.id);
    const job = await Job.findById(jobId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user has resume/skills
    if (!user.resume?.parsedData?.skills?.length && !user.skills?.length) {
      return res.status(400).json({
        success: false,
        message: 'Please upload your resume first to generate a personalized cover letter'
      });
    }

    console.log(`📝 Generating cover letter for ${user.name} → ${job.title}`);

    // Generate cover letter
    const coverLetter = await generateCoverLetter(user, job, { tone, length });

    // Save to user's history (optional)
    if (!user.coverLetterHistory) {
      user.coverLetterHistory = [];
    }
    
    user.coverLetterHistory.push({
      jobId: job._id,
      jobTitle: job.title,
      company: job.company,
      coverLetter,
      generatedAt: new Date()
    });

    // Keep only last 10
    if (user.coverLetterHistory.length > 10) {
      user.coverLetterHistory = user.coverLetterHistory.slice(-10);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Cover letter generated successfully',
      data: coverLetter
    });
  } catch (error) {
    console.error('❌ Cover Letter Generate Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get user's cover letter history
// @route   GET /api/cover-letter/history
// @access  Private
exports.getHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const history = (user.coverLetterHistory || []).reverse();

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error('Cover Letter History Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get latest cover letter
// @route   GET /api/cover-letter/latest
// @access  Private
exports.getLatestCoverLetter = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const history = user.coverLetterHistory || [];

    if (history.length === 0) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No previous cover letter found'
      });
    }

    // Get latest
    const latest = history[history.length - 1];

    res.status(200).json({
      success: true,
      data: latest.coverLetter,
      meta: {
        jobId: latest.jobId,
        jobTitle: latest.jobTitle,
        company: latest.company,
        generatedAt: latest.generatedAt
      }
    });
  } catch (error) {
    console.error('Get Latest Cover Letter Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};