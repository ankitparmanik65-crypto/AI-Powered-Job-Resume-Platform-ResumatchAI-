const User = require('../models/User');
const fs = require('fs');
const path = require('path');
const { parseResumeFull } = require('../services/resumeParser');
const { generateResumeFeedback, generateLearningRecommendations } = require('../services/groqaiService');

// @desc    Upload and parse resume
// @route   POST /api/resume/upload
// @access  Private
exports.uploadResume = async (req, res) => {
  try {
    console.log('📤 Upload request received');
    console.log('🔍 File:', req.file);
    console.log('👤 User:', req.user.id);

    if (!req.file) {
      console.log('❌ No file in request');
      return res.status(400).json({
        success: false,
        message: 'Please upload a resume file'
      });
    }

    console.log('✅ File uploaded successfully:');
    console.log('   - Filename:', req.file.filename);
    console.log('   - Path:', req.file.path);
    console.log('   - Size:', req.file.size);

    // Parse resume
    console.log('🔄 Starting resume parsing...');
    let parsedData = null;
    try {
      parsedData = await parseResumeFull(req.file.path);
      console.log('✅ Resume parsed successfully');
    } catch (parseError) {
      console.error('❌ Parse error:', parseError);
    }

    // Update user with resume info
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Delete old resume if exists
    if (user.resume && user.resume.filePath) {
      const oldFilePath = path.join(__dirname, '../../', user.resume.filePath);
      console.log('🗑️ Old resume path:', oldFilePath);
      if (fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
          console.log('✅ Old resume deleted');
        } catch (err) {
          console.error('❌ Error deleting old resume:', err);
        }
      }
    }

    const relativePath = path.relative(path.join(__dirname, '../../'), req.file.path).replace(/\\/g, '/');
    console.log('📁 Relative path:', relativePath);

    user.resume = {
      fileName: req.file.originalname,
      filePath: relativePath,
      parsedData: parsedData ? {
        skills: parsedData.extractedData?.skills || [],
        name: parsedData.extractedData?.name || null,
        email: parsedData.extractedData?.email || null,
        phone: parsedData.extractedData?.phone || null,
        education: parsedData.extractedData?.education || [],
        experience: parsedData.extractedData?.experience || [],
        fullText: parsedData.fullText?.substring(0, 5000) || null,
        pageCount: parsedData.pageCount || 0,
        wordCount: parsedData.extractedData?.wordCount || 0,
        parsedAt: new Date()
      } : null,
      uploadDate: new Date()
    };

    if (parsedData && parsedData.extractedData?.skills && parsedData.extractedData.skills.length > 0) {
      user.skills = parsedData.extractedData.skills;
    }

    await user.save();
    console.log('✅ User updated with resume');

    res.status(200).json({
      success: true,
      message: 'Resume uploaded and parsed successfully',
      data: {
        fileName: req.file.originalname,
        filePath: relativePath,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        uploadDate: user.resume.uploadDate,
        parsedData: user.resume.parsedData ? {
          skills: user.resume.parsedData.skills || [],
          name: user.resume.parsedData.name,
          email: user.resume.parsedData.email,
          phone: user.resume.parsedData.phone,
          skillCount: user.resume.parsedData.skills?.length || 0,
          wordCount: user.resume.parsedData.wordCount || 0,
          pageCount: user.resume.parsedData.pageCount || 0
        } : null
      }
    });
  } catch (error) {
    console.error('❌ Upload Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// @desc    Get resume details
// @route   GET /api/resume
// @access  Private
exports.getResume = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.resume || !user.resume.fileName) {
      return res.status(404).json({
        success: false,
        message: 'No resume found. Please upload a resume first.'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        fileName: user.resume.fileName,
        filePath: user.resume.filePath,
        uploadDate: user.resume.uploadDate,
        parsedData: user.resume.parsedData || null
      }
    });
  } catch (error) {
    console.error('Get Resume Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete resume
// @route   DELETE /api/resume
// @access  Private
exports.deleteResume = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.resume || !user.resume.filePath) {
      return res.status(404).json({
        success: false,
        message: 'No resume found to delete'
      });
    }

    const filePath = path.join(__dirname, '../../', user.resume.filePath);
    console.log('🗑️ Deleting resume:', filePath);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        console.log('✅ Resume deleted');
      } catch (err) {
        console.error('❌ Error deleting file:', err);
      }
    }

    user.resume = {};
    user.skills = [];
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error('Delete Resume Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get AI feedback for resume
// @route   POST /api/resume/feedback
// @access  Private
exports.getResumeFeedback = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.resume || !user.resume.parsedData) {
      return res.status(404).json({
        success: false,
        message: 'No parsed resume found. Please upload and parse resume first.'
      });
    }

    // Check if feedback already exists and is not too old (cache for 1 hour)
    if (user.resume.parsedData.feedback && 
        user.resume.parsedData.feedback.generatedAt && 
        (Date.now() - new Date(user.resume.parsedData.feedback.generatedAt).getTime() < 3600000)) {
      return res.status(200).json({
        success: true,
        message: 'Feedback retrieved from cache',
        data: user.resume.parsedData.feedback
      });
    }

    console.log('🤖 Generating new feedback...');
    const feedback = await generateResumeFeedback(
      user.resume.parsedData.fullText || '',
      user.resume.parsedData.skills || []
    );

    user.resume.parsedData.feedback = {
      ...feedback,
      generatedAt: new Date()
    };
    await user.save();

    res.status(200).json({
      success: true,
      message: 'AI feedback generated successfully',
      data: feedback
    });
  } catch (error) {
    console.error('❌ Feedback Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get learning recommendations
// @route   POST /api/resume/learning
// @access  Private
exports.getLearningRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    if (!user.resume || !user.resume.parsedData) {
      return res.status(404).json({
        success: false,
        message: 'No parsed resume found. Please upload and parse resume first.'
      });
    }

    const { careerGoals } = req.body;
    const recommendations = await generateLearningRecommendations(
      user.resume.parsedData.skills || [],
      careerGoals || 'Full Stack Developer'
    );

    res.status(200).json({
      success: true,
      message: 'Learning recommendations generated',
      data: recommendations
    });
  } catch (error) {
    console.error('❌ Learning Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};