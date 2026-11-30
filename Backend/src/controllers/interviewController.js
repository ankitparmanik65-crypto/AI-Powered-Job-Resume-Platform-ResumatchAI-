const User = require('../models/User');
const { generateInterviewQuestions } = require('../services/groqaiService');

// @desc    Generate interview questions
// @route   POST /api/interview/generate
// @access  Private
exports.generateQuestions = async (req, res) => {
  try {
    const { jobTitle, skills, experienceLevel } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const finalJobTitle = jobTitle || 'Software Developer';
    const finalSkills = skills && skills.length > 0 
      ? skills 
      : (user.resume?.parsedData?.skills || user.skills || ['JavaScript', 'React', 'Node.js']);
    const finalLevel = experienceLevel || 'Mid Level';

    if (!finalJobTitle) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a job title'
      });
    }

    console.log(`🎤 Generating interview questions for: ${finalJobTitle}`);

    const questions = await generateInterviewQuestions(
      finalJobTitle,
      finalSkills,
      finalLevel
    );

    // ✅ Save to database
    if (!user.interviewHistory) {
      user.interviewHistory = [];
    }

    user.interviewHistory.push({
      jobTitle: finalJobTitle,
      experienceLevel: finalLevel,
      skills: finalSkills,
      questions,
      generatedAt: new Date()
    });

    // Keep only last 10
    if (user.interviewHistory.length > 10) {
      user.interviewHistory = user.interviewHistory.slice(-10);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Interview questions generated successfully',
      data: questions
    });
  } catch (error) {
    console.error('❌ Interview Generate Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get latest interview questions
// @route   GET /api/interview/latest
// @access  Private
exports.getLatestQuestions = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const history = user.interviewHistory || [];
    
    if (history.length === 0) {
      return res.status(200).json({
        success: true,
        data: null,
        message: 'No previous interview questions found'
      });
    }

    // Get the latest one
    const latest = history[history.length - 1];

    res.status(200).json({
      success: true,
      data: latest.questions,
      meta: {
        jobTitle: latest.jobTitle,
        experienceLevel: latest.experienceLevel,
        skills: latest.skills,
        generatedAt: latest.generatedAt
      }
    });
  } catch (error) {
    console.error('Get Latest Questions Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all interview history
// @route   GET /api/interview/history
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

    const history = (user.interviewHistory || []).reverse().map(item => ({
      jobTitle: item.jobTitle,
      experienceLevel: item.experienceLevel,
      skills: item.skills,
      generatedAt: item.generatedAt,
      totalQuestions: item.questions?.totalQuestions || 0
    }));

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error('Interview History Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};