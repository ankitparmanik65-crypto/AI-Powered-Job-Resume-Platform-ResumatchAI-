const User = require('../models/User');
const Job = require('../models/Job');
const { generateJobMatch } = require('../services/groqaiService');

// @desc    Get job match score for a specific job
// @route   POST /api/match/:jobId
// @access  Private
exports.getJobMatch = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const job = await Job.findById(req.params.jobId);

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

    // Check if user has parsed resume
    if (!user.resume || !user.resume.parsedData) {
      return res.status(400).json({
        success: false,
        message: 'Please upload and parse your resume first'
      });
    }

    // Check cache (24 hours)
    if (user.resume.parsedData.jobMatches && 
        user.resume.parsedData.jobMatches[job._id] && 
        user.resume.parsedData.jobMatches[job._id].generatedAt && 
        (Date.now() - new Date(user.resume.parsedData.jobMatches[job._id].generatedAt).getTime() < 86400000)) {
      return res.status(200).json({
        success: true,
        message: 'Match score retrieved from cache',
        data: user.resume.parsedData.jobMatches[job._id]
      });
    }

    console.log('🤖 Generating new job match...');
    
    const matchResult = await generateJobMatch(
      user.resume.parsedData.fullText || '',
      job.description || '',
      job.skills || []
    );

    // Save match to user
    if (!user.resume.parsedData.jobMatches) {
      user.resume.parsedData.jobMatches = {};
    }
    
    user.resume.parsedData.jobMatches[job._id] = {
      ...matchResult,
      generatedAt: new Date(),
      jobTitle: job.title,
      company: job.company
    };
    
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Job match generated successfully',
      data: matchResult
    });
  } catch (error) {
    console.error('❌ Match Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all job matches for the user
// @route   GET /api/match/all
// @access  Private
exports.getAllMatches = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.resume || !user.resume.parsedData || !user.resume.parsedData.jobMatches) {
      return res.status(200).json({
        success: true,
        message: 'No job matches found',
        data: {}
      });
    }

    // Sort matches by matchScore
    const matches = user.resume.parsedData.jobMatches;
    const sortedMatches = Object.fromEntries(
      Object.entries(matches).sort((a, b) => b[1].matchScore - a[1].matchScore)
    );

    res.status(200).json({
      success: true,
      data: sortedMatches
    });
  } catch (error) {
    console.error('❌ Get All Matches Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get ATS score for resume
// @route   GET /api/match/ats
// @access  Private
exports.getATSScore = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.resume || !user.resume.parsedData) {
      return res.status(400).json({
        success: false,
        message: 'Please upload and parse your resume first'
      });
    }

    // Check cache (24 hours)
    if (user.resume.parsedData.atsScore && 
        user.resume.parsedData.atsScore.generatedAt && 
        (Date.now() - new Date(user.resume.parsedData.atsScore.generatedAt).getTime() < 86400000)) {
      return res.status(200).json({
        success: true,
        message: 'ATS score retrieved from cache',
        data: user.resume.parsedData.atsScore
      });
    }

    const parsedData = user.resume.parsedData;
    let score = 0;
    let feedback = [];

    // 1. Skills (30 points)
    const skillCount = parsedData.skills?.length || 0;
    if (skillCount >= 10) {
      score += 30;
      feedback.push('✅ Good number of skills listed');
    } else if (skillCount >= 5) {
      score += 20;
      feedback.push('⚠️ Consider adding more skills');
    } else {
      score += 10;
      feedback.push('❌ Add more relevant skills');
    }

    // 2. Experience (25 points)
    const experienceCount = parsedData.experience?.length || 0;
    if (experienceCount >= 3) {
      score += 25;
      feedback.push('✅ Good experience section');
    } else if (experienceCount >= 1) {
      score += 15;
      feedback.push('⚠️ Add more experience details');
    } else {
      score += 5;
      feedback.push('❌ Add experience section');
    }

    // 3. Education (15 points)
    const educationCount = parsedData.education?.length || 0;
    if (educationCount >= 1) {
      score += 15;
      feedback.push('✅ Education section present');
    } else {
      score += 5;
      feedback.push('❌ Add education section');
    }

    // 4. Contact Information (15 points)
    if (parsedData.email) score += 7;
    if (parsedData.phone) score += 8;
    if (!parsedData.email) feedback.push('❌ Add email address');
    if (!parsedData.phone) feedback.push('❌ Add phone number');

    // 5. Resume Length (15 points)
    const wordCount = parsedData.wordCount || 0;
    if (wordCount >= 300 && wordCount <= 600) {
      score += 15;
      feedback.push('✅ Perfect resume length');
    } else if (wordCount > 600) {
      score += 10;
      feedback.push('⚠️ Resume is too long, consider shortening');
    } else if (wordCount < 300) {
      score += 5;
      feedback.push('⚠️ Resume is too short, add more details');
    }

    // Save ATS score
    const atsScore = {
      overallScore: score,
      breakdown: {
        skills: Math.min(30, (skillCount / 10) * 30),
        experience: Math.min(25, (experienceCount / 3) * 25),
        education: educationCount >= 1 ? 15 : 5,
        contact: (parsedData.email ? 7 : 0) + (parsedData.phone ? 8 : 0),
        length: Math.min(15, (wordCount / 450) * 15)
      },
      feedback: feedback,
      generatedAt: new Date()
    };

    user.resume.parsedData.atsScore = atsScore;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'ATS score generated successfully',
      data: atsScore
    });
  } catch (error) {
    console.error('❌ ATS Score Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};