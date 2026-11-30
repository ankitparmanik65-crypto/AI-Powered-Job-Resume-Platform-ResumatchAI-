const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Get personalized updates & alerts
// @route   GET /api/updates
// @access  Private
exports.getUpdates = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updates = [];

    // ============================================
    // CANDIDATE UPDATES
    // ============================================
    if (user.role === 'candidate') {
      
      // 1. Application Status Updates
      const applications = await Application.find({ userId: user._id })
        .populate('jobId', 'title company')
        .sort({ updatedAt: -1 })
        .limit(5);

      applications.forEach(app => {
        if (!app.jobId) return;

        if (app.status === 'Shortlisted') {
          updates.push({
            type: 'application_status',
            priority: 'high',
            icon: '🎉',
            title: 'Application Shortlisted!',
            message: `Your application for ${app.jobId.title} at ${app.jobId.company} was shortlisted!`,
            link: '/applications',
            actionText: 'View Status',
            timestamp: app.updatedAt,
            color: 'success'
          });
        } else if (app.status === 'Reviewed') {
          updates.push({
            type: 'application_status',
            priority: 'medium',
            icon: '👀',
            title: 'Application Under Review',
            message: `Your application for ${app.jobId.title} is being reviewed.`,
            link: '/applications',
            actionText: 'View Details',
            timestamp: app.updatedAt,
            color: 'info'
          });
        } else if (app.status === 'Hired') {
          updates.push({
            type: 'application_status',
            priority: 'high',
            icon: '🎊',
            title: 'Congratulations! You are Hired!',
            message: `You've been hired for ${app.jobId.title} at ${app.jobId.company}!`,
            link: '/applications',
            actionText: 'View Offer',
            timestamp: app.updatedAt,
            color: 'success'
          });
        } else if (app.status === 'Rejected') {
          updates.push({
            type: 'application_status',
            priority: 'low',
            icon: '💭',
            title: 'Application Update',
            message: `Your application for ${app.jobId.title} was not selected this time.`,
            link: '/jobs',
            actionText: 'Find Similar Jobs',
            timestamp: app.updatedAt,
            color: 'warning'
          });
        }
      });

      // 2. Pending Applications Reminder
      const pendingCount = applications.filter(a => a.status === 'Pending').length;
      if (pendingCount > 0) {
        updates.push({
          type: 'reminder',
          priority: 'low',
          icon: '⏳',
          title: `${pendingCount} Application${pendingCount > 1 ? 's' : ''} Pending`,
          message: `You have ${pendingCount} application${pendingCount > 1 ? 's' : ''} awaiting response.`,
          link: '/applications',
          actionText: 'View All',
          timestamp: new Date(),
          color: 'info'
        });
      }

      // 3. AI Job Matches (based on skills)
      if (user.resume?.parsedData?.skills?.length > 0) {
        const skills = user.resume.parsedData.skills;
        const matchingJobs = await Job.find({
          isActive: true,
          skills: { $in: skills },
          _id: { $nin: applications.map(a => a.jobId?._id) }
        })
          .sort({ createdAt: -1 })
          .limit(3);

        matchingJobs.forEach(job => {
          const matchCount = job.skills?.filter(s => skills.includes(s)).length || 0;
          const matchPercent = Math.round((matchCount / (job.skills?.length || 1)) * 100);

          if (matchPercent >= 40) {
            updates.push({
              type: 'job_match',
              priority: 'high',
              icon: '🎯',
              title: `New Job Match (${matchPercent}%)`,
              message: `${job.title} at ${job.company} matches your skills!`,
              link: `/jobs/${job._id}`,
              actionText: 'View Job',
              timestamp: job.createdAt,
              color: 'accent',
              meta: { matchPercent }
            });
          }
        });
      }

      // 4. Resume Status
      if (!user.resume?.fileName) {
        updates.push({
          type: 'reminder',
          priority: 'high',
          icon: '📄',
          title: 'Upload Your Resume',
          message: 'Upload your resume to get AI-powered job matches and feedback.',
          link: '/resume',
          actionText: 'Upload Now',
          timestamp: new Date(),
          color: 'warning'
        });
      } else {
        // ATS Score reminder
        const atsScore = user.resume.parsedData?.atsScore?.overallScore || 0;
        if (atsScore > 0 && atsScore < 70) {
          updates.push({
            type: 'tip',
            priority: 'medium',
            icon: '📈',
            title: 'Improve Your ATS Score',
            message: `Your ATS score is ${atsScore}%. Follow our suggestions to improve it.`,
            link: '/resume',
            actionText: 'View Suggestions',
            timestamp: new Date(),
            color: 'info'
          });
        }
      }

      // 5. Saved Jobs Reminder
      const savedCount = user.savedJobs?.length || 0;
      if (savedCount > 0) {
        updates.push({
          type: 'reminder',
          priority: 'low',
          icon: '⭐',
          title: `${savedCount} Saved Job${savedCount > 1 ? 's' : ''}`,
          message: `You have ${savedCount} saved job${savedCount > 1 ? 's' : ''}. Don't forget to apply!`,
          link: '/saved',
          actionText: 'View Saved',
          timestamp: new Date(),
          color: 'info'
        });
      }

      // 6. Interview Prep Tip
      if (applications.length >= 3) {
        updates.push({
          type: 'tip',
          priority: 'medium',
          icon: '🎤',
          title: 'Ready for Interviews?',
          message: 'Practice with AI-generated interview questions tailored to your target roles.',
          link: '/interview-prep',
          actionText: 'Practice Now',
          timestamp: new Date(),
          color: 'accent'
        });
      }

      // 7. AI Cover Letter Tip
      updates.push({
        type: 'tip',
        priority: 'low',
        icon: '✍️',
        title: 'Stand Out with Cover Letters',
        message: 'Generate personalized AI cover letters for your applications.',
        link: '/cover-letter',
        actionText: 'Generate Now',
        timestamp: new Date(),
        color: 'accent'
      });
    }

    // ============================================
    // RECRUITER UPDATES
    // ============================================
    if (user.role === 'recruiter') {
      
      // 1. Get recruiter's jobs
      const jobs = await Job.find({ postedBy: user._id });
      const jobIds = jobs.map(j => j._id);

      // 2. New Applications
      const recentApplications = await Application.find({ 
        jobId: { $in: jobIds },
        status: 'Pending'
      })
        .populate('userId', 'name email')
        .populate('jobId', 'title')
        .sort({ appliedAt: -1 })
        .limit(5);

      recentApplications.forEach(app => {
        if (!app.userId || !app.jobId) return;

        updates.push({
          type: 'new_application',
          priority: 'high',
          icon: '📬',
          title: 'New Application Received',
          message: `${app.userId.name} applied for ${app.jobId.title}`,
          link: '/recruiter/dashboard',
          actionText: 'Review',
          timestamp: app.appliedAt,
          color: 'success'
        });
      });

      // 3. Pending Applications Summary
      const pendingApps = await Application.countDocuments({ 
        jobId: { $in: jobIds },
        status: 'Pending'
      });

      if (pendingApps > 0) {
        updates.push({
          type: 'reminder',
          priority: 'medium',
          icon: '⏰',
          title: `${pendingApps} Application${pendingApps > 1 ? 's' : ''} to Review`,
          message: `You have ${pendingApps} pending application${pendingApps > 1 ? 's' : ''} to review.`,
          link: '/recruiter/dashboard',
          actionText: 'Review Now',
          timestamp: new Date(),
          color: 'warning'
        });
      }

      // 4. Job Performance Insights
      if (jobs.length > 0) {
        const topJob = jobs.reduce((max, job) => 
          (job.views || 0) > (max.views || 0) ? job : max, jobs[0]
        );

        if (topJob && topJob.views > 0) {
          updates.push({
            type: 'insight',
            priority: 'low',
            icon: '📊',
            title: 'Top Performing Job',
            message: `"${topJob.title}" got ${topJob.views} views and ${topJob.applicationCount || 0} applications.`,
            link: '/analytics',
            actionText: 'View Analytics',
            timestamp: new Date(),
            color: 'info'
          });
        }
      }

      // 5. Top Candidate Match
      const recentCandidates = await User.find({
        role: 'candidate',
        'resume.parsedData.skills': { $exists: true, $ne: [] }
      })
        .sort({ updatedAt: -1 })
        .limit(20);

      if (jobs.length > 0 && recentCandidates.length > 0) {
        // Find best match
        let bestMatch = null;
        let bestScore = 0;

        jobs.forEach(job => {
          recentCandidates.forEach(candidate => {
            const candidateSkills = candidate.resume?.parsedData?.skills || [];
            const jobSkills = job.skills || [];
            const matched = candidateSkills.filter(s => 
              jobSkills.some(js => js.toLowerCase() === s.toLowerCase())
            ).length;
            const score = Math.round((matched / (jobSkills.length || 1)) * 100);

            if (score > bestScore && score >= 50) {
              bestScore = score;
              bestMatch = { candidate, job, score };
            }
          });
        });

        if (bestMatch) {
          updates.push({
            type: 'candidate_match',
            priority: 'high',
            icon: '🎯',
            title: `Top Candidate Match (${bestMatch.score}%)`,
            message: `${bestMatch.candidate.name} matches ${bestMatch.job.title}`,
            link: '/recruiter/dashboard',
            actionText: 'View Candidate',
            timestamp: new Date(),
            color: 'accent'
          });
        }
      }

      // 6. No Jobs Posted Reminder
      if (jobs.length === 0) {
        updates.push({
          type: 'reminder',
          priority: 'high',
          icon: '💼',
          title: 'Post Your First Job',
          message: 'Start hiring by posting your first job opening.',
          link: '/post-job',
          actionText: 'Post Job',
          timestamp: new Date(),
          color: 'warning'
        });
      }

      // 7. Analytics Tip
      if (jobs.length > 0) {
        updates.push({
          type: 'tip',
          priority: 'low',
          icon: '📈',
          title: 'Track Your Hiring Performance',
          message: 'View detailed analytics on your jobs and applications.',
          link: '/analytics',
          actionText: 'View Analytics',
          timestamp: new Date(),
          color: 'info'
        });
      }
    }

    // ============================================
    // COMMON UPDATES (All Users)
    // ============================================
    
    // Sort by priority and timestamp
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    updates.sort((a, b) => {
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

    res.status(200).json({
      success: true,
      count: updates.length,
      data: updates
    });
  } catch (error) {
    console.error('Get Updates Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};