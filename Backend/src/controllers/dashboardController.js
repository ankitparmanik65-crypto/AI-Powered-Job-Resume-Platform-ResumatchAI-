const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// ============ ATS SCORE CALCULATION HELPER ============
function calculateATSScore(parsedData) {
  let score = 0;

  // 1. Skills (30 points)
  const skillCount = parsedData.skills?.length || 0;
  if (skillCount >= 10) score += 30;
  else if (skillCount >= 5) score += 20;
  else if (skillCount > 0) score += 10;

  // 2. Experience (25 points)
  const experienceCount = parsedData.experience?.length || 0;
  if (experienceCount >= 3) score += 25;
  else if (experienceCount >= 1) score += 15;

  // 3. Education (15 points)
  const educationCount = parsedData.education?.length || 0;
  if (educationCount >= 1) score += 15;
  else score += 5;

  // 4. Contact Info (15 points)
  if (parsedData.email) score += 7;
  if (parsedData.phone) score += 8;

  // 5. Resume Length (15 points)
  const wordCount = parsedData.wordCount || 0;
  if (wordCount >= 300 && wordCount <= 600) score += 15;
  else if (wordCount > 600) score += 10;
  else if (wordCount > 0) score += 5;

  return Math.min(100, score);
}

// ============ CANDIDATE STATS ============
// @desc    Get candidate dashboard stats
// @route   GET /api/dashboard/candidate
// @access  Private
exports.getCandidateStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ============ AUTO-GENERATE ATS SCORE ============
    let atsScore = user.resume?.parsedData?.atsScore?.overallScore || 0;

    // If resume exists but ATS score not generated, generate it now
    if (
      user.resume?.parsedData &&
      (!user.resume.parsedData.atsScore || !user.resume.parsedData.atsScore.overallScore)
    ) {
      try {
        atsScore = calculateATSScore(user.resume.parsedData);

        // Generate feedback array
        const feedback = [];
        const parsedData = user.resume.parsedData;

        const skillCount = parsedData.skills?.length || 0;
        if (skillCount >= 10) feedback.push('✅ Good number of skills listed');
        else if (skillCount >= 5) feedback.push('⚠️ Consider adding more skills');
        else feedback.push('❌ Add more relevant skills');

        const experienceCount = parsedData.experience?.length || 0;
        if (experienceCount >= 3) feedback.push('✅ Good experience section');
        else if (experienceCount >= 1) feedback.push('⚠️ Add more experience details');
        else feedback.push('❌ Add experience section');

        if (!parsedData.email) feedback.push('❌ Add email address');
        if (!parsedData.phone) feedback.push('❌ Add phone number');

        user.resume.parsedData.atsScore = {
          overallScore: atsScore,
          breakdown: {
            skills: Math.min(30, (skillCount / 10) * 30),
            experience: Math.min(25, (experienceCount / 3) * 25),
            education: (parsedData.education?.length || 0) >= 1 ? 15 : 5,
            contact: (parsedData.email ? 7 : 0) + (parsedData.phone ? 8 : 0),
            length: Math.min(15, ((parsedData.wordCount || 0) / 450) * 15)
          },
          feedback,
          generatedAt: new Date()
        };

        await user.save();
        console.log('✅ ATS Score auto-generated:', atsScore);
      } catch (err) {
        console.error('ATS auto-generate error:', err);
      }
    }

    // ============ APPLICATION STATS ============
    const applications = await Application.find({ userId: req.user.id });
    const totalApplications = applications.length;
    const pending = applications.filter(a => a.status === 'Pending').length;
    const reviewed = applications.filter(a => a.status === 'Reviewed').length;
    const shortlisted = applications.filter(a => a.status === 'Shortlisted').length;
    const rejected = applications.filter(a => a.status === 'Rejected').length;
    const hired = applications.filter(a => a.status === 'Hired').length;

    // ============ RESUME STATS ============
    const hasResume = !!(user.resume && user.resume.fileName);
    const skillsCount = user.resume?.parsedData?.skills?.length || 0;
    const feedbackScore = user.resume?.parsedData?.feedback?.overallScore || 0;

    // ============ OTHER STATS ============
    const savedJobsCount = user.savedJobs?.length || 0;
    const jobMatchesCount = user.resume?.parsedData?.jobMatches
      ? Object.keys(user.resume.parsedData.jobMatches).length
      : 0;

    // ============ RECENT APPLICATIONS ============
    const recentApplications = await Application.find({ userId: req.user.id })
      .populate('jobId', 'title company location')
      .sort({ appliedAt: -1 })
      .limit(5);

    // ============ RECOMMENDED JOBS ============
    let recommendedJobs = [];
    if (user.resume?.parsedData?.skills?.length > 0) {
      recommendedJobs = await Job.find({
        isActive: true,
        skills: { $in: user.resume.parsedData.skills }
      })
        .sort({ createdAt: -1 })
        .limit(5);
    } else {
      recommendedJobs = await Job.find({ isActive: true })
        .sort({ createdAt: -1 })
        .limit(5);
    }

    res.status(200).json({
      success: true,
      data: {
        profile: {
          name: user.name,
          email: user.email,
          role: user.role
        },
        resume: {
          hasResume,
          skillsCount,
          atsScore,
          feedbackScore
        },
        applications: {
          total: totalApplications,
          pending,
          reviewed,
          shortlisted,
          rejected,
          hired
        },
        savedJobs: savedJobsCount,
        jobMatches: jobMatchesCount,
        recentApplications,
        recommendedJobs
      }
    });
  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============ RECRUITER STATS ============
// @desc    Get recruiter dashboard stats
// @route   GET /api/dashboard/recruiter
// @access  Private (Recruiter only)
exports.getRecruiterStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can access this'
      });
    }

    // Jobs posted
    const jobs = await Job.find({ postedBy: req.user.id });
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter(j => j.isActive).length;

    // Total views
    const totalViews = jobs.reduce((sum, job) => sum + (job.views || 0), 0);

    // Applications
    const jobIds = jobs.map(j => j._id);
    const applications = await Application.find({ jobId: { $in: jobIds } });

    const totalApplications = applications.length;
    const pending = applications.filter(a => a.status === 'Pending').length;
    const shortlisted = applications.filter(a => a.status === 'Shortlisted').length;
    const hired = applications.filter(a => a.status === 'Hired').length;
    const rejected = applications.filter(a => a.status === 'Rejected').length;

    // Recent applications
    const recentApplications = await Application.find({ jobId: { $in: jobIds } })
      .populate('userId', 'name email')
      .populate('jobId', 'title')
      .sort({ appliedAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      data: {
        jobs: {
          total: totalJobs,
          active: activeJobs,
          totalViews
        },
        applications: {
          total: totalApplications,
          pending,
          shortlisted,
          hired,
          rejected
        },
        recentApplications
      }
    });
  } catch (error) {
    console.error('Recruiter Stats Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};