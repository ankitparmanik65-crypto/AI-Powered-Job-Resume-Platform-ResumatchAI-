const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// ============ CANDIDATE ANALYTICS ============
// @desc    Get candidate analytics
// @route   GET /api/analytics/candidate
// @access  Private
exports.getCandidateAnalytics = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Application status breakdown
    const applications = await Application.find({ userId: req.user.id });
    const statusData = [
      { name: 'Pending', value: applications.filter(a => a.status === 'Pending').length },
      { name: 'Reviewed', value: applications.filter(a => a.status === 'Reviewed').length },
      { name: 'Shortlisted', value: applications.filter(a => a.status === 'Shortlisted').length },
      { name: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length },
      { name: 'Hired', value: applications.filter(a => a.status === 'Hired').length }
    ].filter(item => item.value > 0);

    // Application timeline (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const timelineData = await Application.aggregate([
      {
        $match: {
          userId: user._id,
          appliedAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$appliedAt' },
            month: { $month: '$appliedAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Format timeline data
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timelineFormatted = timelineData.map(item => ({
      month: `${months[item._id.month - 1]} ${item._id.year}`,
      applications: item.count
    }));

    // Skill analysis from resume
    const skills = user.resume?.parsedData?.skills || [];
    const topSkills = skills.slice(0, 8).map(skill => ({
      skill,
      level: Math.floor(Math.random() * 30) + 70 // Simulated skill level
    }));

    // ATS Score breakdown
    const atsBreakdown = user.resume?.parsedData?.atsScore?.breakdown || {};
    const atsData = [
      { name: 'Skills', score: atsBreakdown.skills || 0, max: 30 },
      { name: 'Experience', score: atsBreakdown.experience || 0, max: 25 },
      { name: 'Education', score: atsBreakdown.education || 0, max: 15 },
      { name: 'Contact', score: atsBreakdown.contact || 0, max: 15 },
      { name: 'Length', score: atsBreakdown.length || 0, max: 15 }
    ];

    // Match scores distribution
    const jobMatches = user.resume?.parsedData?.jobMatches || {};
    const matchScores = Object.values(jobMatches).map(m => m.matchScore || 0);
    const matchDistribution = [
      { range: '0-25%', count: matchScores.filter(s => s <= 25).length },
      { range: '26-50%', count: matchScores.filter(s => s > 25 && s <= 50).length },
      { range: '51-75%', count: matchScores.filter(s => s > 50 && s <= 75).length },
      { range: '76-100%', count: matchScores.filter(s => s > 75).length }
    ];

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalApplications: applications.length,
          shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
          hired: applications.filter(a => a.status === 'Hired').length,
          savedJobs: user.savedJobs?.length || 0,
          jobMatches: Object.keys(jobMatches).length,
          atsScore: user.resume?.parsedData?.atsScore?.overallScore || 0,
          feedbackScore: user.resume?.parsedData?.feedback?.overallScore || 0
        },
        statusData,
        timelineData: timelineFormatted,
        topSkills,
        atsData,
        matchDistribution
      }
    });
  } catch (error) {
    console.error('Candidate Analytics Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ============ RECRUITER ANALYTICS ============
// @desc    Get recruiter analytics
// @route   GET /api/analytics/recruiter
// @access  Private (Recruiter only)
exports.getRecruiterAnalytics = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || user.role !== 'recruiter') {
      return res.status(403).json({
        success: false,
        message: 'Only recruiters can access this'
      });
    }

    // Jobs
    const jobs = await Job.find({ postedBy: req.user.id });
    const jobIds = jobs.map(j => j._id);

    // Applications
    const applications = await Application.find({ jobId: { $in: jobIds } });

    // Job performance (top 5 jobs by applications)
    const jobPerformance = await Promise.all(
      jobs.slice(0, 5).map(async (job) => {
        const apps = applications.filter(a => a.jobId.toString() === job._id.toString());
        return {
          title: job.title.length > 20 ? job.title.substring(0, 20) + '...' : job.title,
          applications: apps.length,
          views: job.views || 0,
          shortlisted: apps.filter(a => a.status === 'Shortlisted').length,
          hired: apps.filter(a => a.status === 'Hired').length
        };
      })
    );

    // Application status breakdown
    const statusData = [
      { name: 'Pending', value: applications.filter(a => a.status === 'Pending').length },
      { name: 'Reviewed', value: applications.filter(a => a.status === 'Reviewed').length },
      { name: 'Shortlisted', value: applications.filter(a => a.status === 'Shortlisted').length },
      { name: 'Rejected', value: applications.filter(a => a.status === 'Rejected').length },
      { name: 'Hired', value: applications.filter(a => a.status === 'Hired').length }
    ].filter(item => item.value > 0);

    // Application timeline
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const timelineData = await Application.aggregate([
      {
        $match: {
          jobId: { $in: jobIds },
          appliedAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$appliedAt' },
            month: { $month: '$appliedAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const timelineFormatted = timelineData.map(item => ({
      month: `${months[item._id.month - 1]} ${item._id.year}`,
      applications: item.count
    }));

    // Top skills in applicants
    const applicantIds = applications.map(a => a.userId);
    const applicants = await User.find({ _id: { $in: applicantIds } });
    
    const skillCount = {};
    applicants.forEach(applicant => {
      const skills = applicant.resume?.parsedData?.skills || [];
      skills.forEach(skill => {
        skillCount[skill] = (skillCount[skill] || 0) + 1;
      });
    });

    const topSkills = Object.entries(skillCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([skill, count]) => ({ skill, count }));

    // Hiring funnel
    const funnelData = [
      { stage: 'Applied', count: applications.length },
      { stage: 'Reviewed', count: applications.filter(a => ['Reviewed', 'Shortlisted', 'Hired'].includes(a.status)).length },
      { stage: 'Shortlisted', count: applications.filter(a => ['Shortlisted', 'Hired'].includes(a.status)).length },
      { stage: 'Hired', count: applications.filter(a => a.status === 'Hired').length }
    ];

    // Summary
    const totalViews = jobs.reduce((sum, job) => sum + (job.views || 0), 0);
    const totalApps = applications.length;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalJobs: jobs.length,
          activeJobs: jobs.filter(j => j.isActive).length,
          totalViews,
          totalApplications: totalApps,
          shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
          hired: applications.filter(a => a.status === 'Hired').length,
          hireRate: totalApps > 0 
            ? Math.round((applications.filter(a => a.status === 'Hired').length / totalApps) * 100) 
            : 0
        },
        jobPerformance,
        statusData,
        timelineData: timelineFormatted,
        topSkills,
        funnelData
      }
    });
  } catch (error) {
    console.error('Recruiter Analytics Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};