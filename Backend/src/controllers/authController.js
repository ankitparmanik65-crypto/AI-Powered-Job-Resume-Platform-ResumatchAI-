const User = require('../models/User');
const { generateToken } = require('../utils/jwt');

// Cookie options
// 🔥 FIX: sameSite ko 'none' kiya aur secure ko true kiya cross-domain ke liye
const cookieOptions = {
  httpOnly: true,
  secure: true,        // Render HTTPS par chalta hai, isliye true
  sameSite: 'none',    // Vercel se Render tak cookie bhejne ke liye 'none' zaroori hai
  maxAge: 7 * 24 * 60 * 60 * 1000
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email and password',
        errorType: 'MISSING_FIELDS'
      });
    }

    // Check if user exists - SPECIFIC MESSAGE
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: '📧 Email already registered. Please login instead.',
        errorType: 'EMAIL_EXISTS'
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'candidate'
    });

    // Generate token
    const token = generateToken(user._id);

    // Set cookie
    res.cookie('token', token, cookieOptions);

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register Error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: '📧 Email already registered. Please login instead.',
        errorType: 'EMAIL_EXISTS'
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
        errorType: 'MISSING_FIELDS'
      });
    }

    // Check for user - SPECIFIC MESSAGE
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '❌ Invalid email or password. Please check your credentials.',
        errorType: 'INVALID_CREDENTIALS'
      });
    }

    // Check if password matches - SPECIFIC MESSAGE
    const isPasswordMatch = await user.matchPassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: '❌ Invalid email or password. Please check your credentials.',
        errorType: 'INVALID_CREDENTIALS'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Set cookie
    res.cookie('token', token, cookieOptions);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.'
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        bio: user.bio,
        location: user.location,
        company: user.company,
        jobTitle: user.jobTitle,
        website: user.website,
        skills: user.skills || [],
        resume: user.resume,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('GetMe Error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Logout user / Clear cookie
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    // 🔥 FIX: Logout me bhi same settings use karein
    res.cookie('token', 'none', {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 0
    });
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};